// path: /src/lib/validateEnv.ts
/**
 * Environment Variable Validation
 * Fails fast on startup if critical env vars are missing
 */

interface EnvVar {
  name: string;
  required: boolean;
  description: string;
}

const REQUIRED_ENV_VARS: EnvVar[] = [
  { name: 'MONGODB_URI', required: true, description: 'MongoDB connection string' },
  { name: 'JWT_SECRET', required: true, description: 'JWT signing secret key' },
];

const OPTIONAL_ENV_VARS: EnvVar[] = [
  { name: 'NEXT_PUBLIC_API_URL', required: false, description: 'API base URL' },
  { name: 'DEFAULT_ADMIN_USERNAME', required: false, description: 'Default admin username' },
  { name: 'DEFAULT_ADMIN_PASSWORD', required: false, description: 'Default admin password' },
  { name: 'TWILIO_ACCOUNT_SID', required: false, description: 'Twilio Account SID for SMS' },
  { name: 'TWILIO_AUTH_TOKEN', required: false, description: 'Twilio Auth Token' },
  { name: 'TWILIO_PHONE_NUMBER', required: false, description: 'Twilio phone number' },
];

/**
 * Validate environment variables at startup
 * Throws an error if any required variable is missing or insecure
 */
export function validateEnv(): void {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required vars
  for (const envVar of REQUIRED_ENV_VARS) {
    const value = process.env[envVar.name];
    if (!value || value.trim() === '') {
      errors.push(`❌ Missing required env var: ${envVar.name} (${envVar.description})`);
    }
  }

  // Check JWT_SECRET is not default
  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret && (
    jwtSecret === 'your_jwt_secret_key_here' ||
    jwtSecret === 'secret' ||
    jwtSecret.length < 32
  )) {
    if (process.env.NODE_ENV === 'production') {
      errors.push('❌ JWT_SECRET is insecure (default or too short). Must be 32+ chars in production.');
    } else {
      warnings.push('⚠️  JWT_SECRET is insecure. Use a strong secret (32+ chars) in production.');
    }
  }

  // Check optional vars
  for (const envVar of OPTIONAL_ENV_VARS) {
    const value = process.env[envVar.name];
    if (!value) {
      warnings.push(`ℹ️  Optional env var not set: ${envVar.name} (${envVar.description})`);
    }
  }

  // Print warnings
  if (warnings.length > 0) {
    console.log('\n🔧 Environment Warnings:');
    warnings.forEach((w) => console.log(`   ${w}`));
  }

  // Fail on errors
  if (errors.length > 0) {
    console.error('\n🚨 Environment Validation Failed:');
    errors.forEach((e) => console.error(`   ${e}`));
    console.error('\n   Fix the above issues and restart the server.\n');

    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  if (errors.length === 0) {
    console.log('✅ Environment validated successfully');
  }
}
