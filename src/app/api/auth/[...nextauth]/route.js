import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

export const authOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "jkporgi@gmail.com" },
        password: { label: "Password", type: "password" },
        portalType: { label: "Portal", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();
        const portalType = String(credentials.portalType || '').trim().toLowerCase();
        let user;
        try {
          user = await db.user.findUnique({
            where: { email }
          });
        } catch (err) {
          logger.warn('Auth database lookup failed:', { code: err?.code || err?.name });
          throw new Error("Database connection temporarily unavailable. Please try again in a moment.", { cause: err });
        }

        if (!user || !user.password) return null;

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) return null;

        if (user.role === "PENDING") {
          throw new Error("Your staff account is pending approval from the administrator (jkporgi@gmail.com).");
        }

        if (user.role === "REJECTED") {
          throw new Error("Your registration was rejected by the administrator.");
        }

        if (user.role === "DISABLED") {
          throw new Error("Your account has been disabled.");
        }

        // Strict separate Admin vs Staff enforcement
        if (portalType === 'admin') {
          if (email !== "jkporgi@gmail.com" || user.role !== "ADMIN") {
            throw new Error("Unauthorized: Only the predefined administrator (jkporgi@gmail.com) can sign in here.");
          }
          return { id: user.id, name: user.name, email: user.email, role: "ADMIN" };
        }

        if (portalType === 'staff') {
          if (email === "jkporgi@gmail.com") {
            throw new Error("Administrator accounts must sign in through the Administrator Login portal.");
          }
          if (user.role === "CUSTOMER") {
            throw new Error("Customer accounts cannot sign in to the Staff Portal.");
          }
          return { id: user.id, name: user.name, email: user.email, role: "STAFF" };
        }

        // Single-admin policy fallback for direct credential API requests:
        // ONLY jkporgi@gmail.com holds the ADMIN role.
        const effectiveRole =
          email === "jkporgi@gmail.com"
            ? "ADMIN"
            : ["ADMIN", "STAFF"].includes(user.role)
              ? "STAFF"
              : user.role === "CUSTOMER"
                ? "CUSTOMER"
                : "STAFF";

        if (effectiveRole === "CUSTOMER" && !user.emailVerified) {
          throw new Error("Please verify your email address before signing in.");
        }

        return { id: user.id, name: user.name, email: user.email, role: effectiveRole };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role || "PENDING";
        token.id = user.id;
        token.email = user.email;
        token.revoked = false;
        return token;
      }

      if (!token?.id) {
        token.revoked = true;
        token.role = null;
        return token;
      }

      // Cache live role/status check for 30s per user to avoid hitting Supabase on every single navigation
      const roleCache = globalThis.__orgiJwtRoleCache || (globalThis.__orgiJwtRoleCache = new Map());
      const cached = roleCache.get(token.id);
      if (cached && Date.now() - cached.at < 30_000) {
        token.revoked = cached.revoked;
        token.role = cached.role;
        token.email = cached.email;
        return token;
      }

      try {
        const dbUser = await db.user.findUnique({
          where: { id: token.id },
          select: { id: true, email: true, role: true },
        });

        const normalizedEmail = dbUser?.email?.toLowerCase();
        const isInvalidStatus = !dbUser || ['PENDING', 'REJECTED', 'DISABLED'].includes(dbUser.role);

        if (isInvalidStatus) {
          roleCache.set(token.id, { at: Date.now(), revoked: true, role: null, email: dbUser?.email || token.email });
          token.revoked = true;
          token.role = null;
          return token;
        }

        const effectiveRole =
          normalizedEmail === 'jkporgi@gmail.com'
            ? 'ADMIN'
            : ['ADMIN', 'STAFF'].includes(dbUser.role)
              ? 'STAFF'
              : dbUser.role === 'CUSTOMER'
                ? 'CUSTOMER'
                : 'STAFF';

        roleCache.set(token.id, { at: Date.now(), revoked: false, role: effectiveRole, email: dbUser.email });
        token.revoked = false;
        token.role = effectiveRole;
        token.email = dbUser.email;
      } catch {
        // Fail closed if DB revalidation fails
        token.revoked = true;
        token.role = null;
      }

      return token;
    },
    async session({ session, token }) {
      if (!token || token.revoked || !token.role || !token.id) {
        return null;
      }
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.id;
        session.user.email = token.email;
      }
      return session;
    }
  },
  events: {
    async createUser({ user }) {
      try {
        await db.customer.create({
          data: {
            userId: user.id,
            companyName: user.name || "New Customer",
            contactPerson: user.name || "New Customer",
            email: user.email,
          }
        });
      } catch (error) {
        logger.error("Failed to auto-create Customer record for OAuth user", error, { userId: user.id, email: user.email });
      }
    }
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  }
};

const handler = NextAuth(authOptions);

export const GET = async (req, ctx) => {
  return handler(req, ctx);
};

export const POST = async (req, ctx) => {
  const ip = getClientIp(req);
  
  // Rate limit: 30 requests per 1 minute for Auth API
  if (!checkRateLimit(`auth:${ip}`, 30, 60 * 1000)) {
    logger.warn('Rate limit exceeded on Auth API', { ip });
    return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), { 
      status: 429,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return handler(req, ctx);
};
