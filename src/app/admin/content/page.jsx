import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import ContentEditor from '@/components/admin/ContentEditor';
import { revalidatePath } from 'next/cache';

export const metadata = {
  title: 'Content Management | Admin',
};

async function saveContentAction(formData) {
  'use server';
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
    throw new Error('Unauthorized');
  }

  const { homepage, about, contact } = formData;

  const upsertSetting = async (key, value) => {
    await db.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
  };

  await upsertSetting('CONTENT_HOMEPAGE', homepage);
  await upsertSetting('CONTENT_ABOUT', about);
  await upsertSetting('CONTENT_CONTACT', contact);

  // Synchronize individual keys for Admin Settings / Company Profile
  try {
    const contactObj = typeof contact === 'string' ? JSON.parse(contact) : contact;
    if (contactObj) {
      if (contactObj.companyName) await upsertSetting('companyName', contactObj.companyName);
      if (contactObj.email) await upsertSetting('contactEmail', contactObj.email);
      if (contactObj.phone !== undefined) await upsertSetting('contactPhone', contactObj.phone);
      if (contactObj.address !== undefined) await upsertSetting('contactAddress', contactObj.address);
      if (contactObj.workingHours) await upsertSetting('workingHours', contactObj.workingHours);
      if (contactObj.linkedin !== undefined) await upsertSetting('socialLinkedIn', contactObj.linkedin);
      if (contactObj.twitter !== undefined) await upsertSetting('socialTwitter', contactObj.twitter);
    }
  } catch (err) {
    console.error('Error syncing contact keys:', err);
  }

  // Log activity
  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (user) {
    await db.activityLog.create({
      data: {
        action: 'CONTENT_PUBLISHED',
        entity: 'SETTING',
        userId: user.id,
        details: 'Updated global site content (Homepage, About, Contact)'
      }
    });
  }

  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/contact');
  revalidatePath('/admin/content');
  revalidatePath('/admin/settings');
  revalidatePath('/admin/quotations/[id]/print', 'page');
  revalidatePath('/admin/billing/[id]/print', 'page');
}

export default async function AdminContentPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
    redirect('/admin/login');
  }

  let settings;
  try {
    settings = await db.setting.findMany({
      where: {
        key: {
          in: ['CONTENT_HOMEPAGE', 'CONTENT_ABOUT', 'CONTENT_CONTACT']
        }
      }
    });
  } catch {
    settings = [];
  }

  return (
    <div className="pb-12 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-admin-heading">Content Management</h1>
        <p className="text-admin-muted text-sm mt-1">Manage Homepage, About Us, and global Contact/Footer information, or jump directly to Services, Products, Industries, and Certifications.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <a href="/admin/services" className="px-3 py-1.5 rounded-md bg-admin-elevated border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent">Manage Services</a>
          <a href="/admin/equipment" className="px-3 py-1.5 rounded-md bg-admin-elevated border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent">Manage Products</a>
          <a href="/admin/industries" className="px-3 py-1.5 rounded-md bg-admin-elevated border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent">Manage Industries</a>
          <a href="/admin/certifications" className="px-3 py-1.5 rounded-md bg-admin-elevated border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent">Manage Certifications</a>
          <a href="/admin/settings" className="px-3 py-1.5 rounded-md bg-admin-elevated border border-admin-border text-xs font-medium text-admin-text hover:border-admin-accent">Company Settings</a>
        </div>
      </div>

      <ContentEditor initialSettings={settings} saveContentAction={saveContentAction} />
    </div>
  );
}
