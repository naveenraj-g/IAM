import 'dotenv/config';
import { auth } from './auth';

/**
 * Seed script to create an OAuth client for the test application.
 * Run with: npx ts-node src/seed-oauth-client.ts
 *
 * Prerequisites:
 * - Database must be running and migrated
 * - A superadmin user must exist in the database
 */

async function seedOAuthClient() {
  try {
    // First, create a superadmin user if one doesn't exist
    const existingUser = await auth.api.signInEmail({
      body: {
        email: 'admin@iam.local',
        password: 'Admin@123456',
      },
    });

    let headers: Headers;

    if (existingUser && existingUser.token) {
      console.log('Signed in as existing admin user');
      headers = new Headers();
      headers.set('Cookie', `better-auth.session_token=${existingUser.token}`);
    } else {
      // Create the admin user
      const newUser = await auth.api.signUpEmail({
        body: {
          name: 'IAM Admin',
          email: 'admin@iam.local',
          password: 'Admin@123456',
        },
      });

      if (!newUser || !newUser.token) {
        console.error('Failed to create admin user');
        process.exit(1);
      }

      console.log('Created new admin user');
      headers = new Headers();
      headers.set('Cookie', `better-auth.session_token=${newUser.token}`);

      // Set user role to superadmin
      // We need to update the user role directly
      const { prismaMain } = await import('./prisma.js');
      await prismaMain.user.update({
        where: { email: 'admin@iam.local' },
        data: { role: 'superadmin' },
      });
      console.log('Set admin user role to superadmin');
    }

    // Create the OAuth client for the test app
    const client = await auth.api.createOAuthClient({
      headers,
      body: {
        client_name: 'Test Client App',
        redirect_uris: ['http://localhost:3000/callback'],
        scope: 'openid profile email offline_access',
        grant_types: ['authorization_code', 'refresh_token'],
        token_endpoint_auth_method: 'client_secret_post',
      },
    });

    // The return type might be nested or direct, we'll use 'as any' to bypass the complex type narrowing for this seed script
    const clientData = client as any;

    console.log('\n========================================');
    console.log('OAuth Client Created Successfully!');
    console.log('========================================');
    console.log(`Client ID:     ${clientData.client_id}`);
    console.log(`Client Secret: ${clientData.client_secret}`);
    console.log(`Name:          ${clientData.client_name}`);
    console.log(`Redirect URIs: ${clientData.redirect_uris}`);
    console.log('========================================');
    console.log('\nAdd these to your test app .env file:');
    console.log(`NEXT_PUBLIC_OAUTH_CLIENT_ID=${clientData.client_id}`);
    console.log(`OAUTH_CLIENT_SECRET=${clientData.client_secret}`);
    console.log('========================================\n');
  } catch (error: any) {
    console.error('Error seeding OAuth client:', error?.message || error);
    process.exit(1);
  }

  process.exit(0);
}

seedOAuthClient();
