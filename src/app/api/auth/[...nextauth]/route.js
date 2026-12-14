import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

export const authOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "ORGI@gmail.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;


        const email = credentials.email.trim().toLowerCase();
        const user = await db.user.findUnique({
          where: { email }
        });

        if (!user || !user.password) return null;

        if (user.role === "ADMIN" && email !== "jkporgi@gmail.com") {
          throw new Error("Unauthorized administrator account.");
        }

        if (user.role === "PENDING") {
          throw new Error("Your account is pending administrator approval.");
        }

        if (user.role === "REJECTED") {
          throw new Error("Your registration was rejected by the administrator.");
        }

        if (user.role === "DISABLED") {
          throw new Error("Your account has been disabled.");
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, _profile }) {
      if (account.provider === "google") {
        // Prevent ATO by checking if email already exists
        const existingUser = await db.user.findUnique({
          where: { email: user.email }
        });

        if (existingUser) {
          // Check if this user already has a Google account linked
          const linkedAccount = await db.account.findFirst({
            where: {
              userId: existingUser.id,
              provider: "google"
            }
          });

          if (!linkedAccount) {
            // An account with this email exists, but no Google account is linked.
            // Deny sign in to prevent account takeover.
            return "/auth/login?error=OAuthAccountNotLinked";
          }
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role || "PENDING";
        token.id = user.id;
        token.email = user.email;
      }

      if (!token?.id) {
        token.revoked = true;
        token.role = null;
        return token;
      }

      try {
        const dbUser = await db.user.findUnique({
          where: { id: token.id },
          select: { id: true, email: true, role: true },
        });

        const normalizedEmail = dbUser?.email?.toLowerCase();
        const isInvalidStatus = !dbUser || ['PENDING', 'REJECTED', 'DISABLED'].includes(dbUser.role);
        const isUnauthorizedAdmin = dbUser?.role === 'ADMIN' && normalizedEmail !== 'jkporgi@gmail.com';

        if (isInvalidStatus || isUnauthorizedAdmin) {
          token.revoked = true;
          token.role = null;
          return token;
        }

        token.revoked = false;
        token.role = dbUser.role;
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
  const ip = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
  
  // Rate limit: 10 requests per 5 minutes for Auth API
  if (!checkRateLimit(ip, 10, 5 * 60 * 1000)) {
    logger.warn('Rate limit exceeded on Auth API', { ip });
    return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), { 
      status: 429,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return handler(req, ctx);
};
