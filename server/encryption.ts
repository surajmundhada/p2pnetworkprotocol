import crypto from "crypto";

// AES-256-GCM encryption (equivalent to Python's Fernet)
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

// Generate a secure encryption key
let encryptionKey: Buffer;

export function initializeEncryption(): void {
  // Generate a random 256-bit key for this session
  encryptionKey = crypto.randomBytes(KEY_LENGTH);
  console.log("[encryption] AES-256-GCM encryption initialized");
}

export function encrypt(data: string): { encrypted: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

export function decrypt(encrypted: string, iv: string, authTag: string): string {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    encryptionKey,
    Buffer.from(iv, "hex"),
    { authTagLength: AUTH_TAG_LENGTH }
  );

  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

// Encrypt data for transmission (simulates encrypted network packet)
export function encryptPacket(data: string): string {
  const { encrypted, iv, authTag } = encrypt(data);
  // Combine all parts into a single string (simulating a network packet)
  return `${iv}:${authTag}:${encrypted}`;
}

// Decrypt data from transmission
export function decryptPacket(packet: string): string {
  const [iv, authTag, encrypted] = packet.split(":");
  return decrypt(encrypted, iv, authTag);
}

// Get encryption info for display
export function getEncryptionInfo(): { algorithm: string; keyLength: number } {
  return {
    algorithm: "AES-256-GCM",
    keyLength: KEY_LENGTH * 8, // bits
  };
}
