import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

export const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface DriveUploadedFile {
  id: string;
  name: string;
  webViewLink?: string;
  createdTime?: string;
}

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
  idToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Token akses Google tidak tersedia.");
    }
    const idToken = await result.user.getIdToken();
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken, idToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const googleLogout = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

const FOLDER_NAME = "Rapat Komite K3 — PT. Fokus Jasa Mitra";
const PPTX_MIME =
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

async function findOrCreateP2k3Folder(accessToken: string): Promise<string | null> {
  const query = encodeURIComponent(
    `mimeType='application/vnd.google-apps.folder' and name='${FOLDER_NAME}' and trashed=false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&pageSize=1`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (searchRes.ok) {
    const data = (await searchRes.json()) as { files?: Array<{ id: string; name: string }> };
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }
  }

  const createRes = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    }),
  });

  if (!createRes.ok) return null;
  const created = (await createRes.json()) as { id?: string };
  return created.id ?? null;
}

export async function uploadPptxToGoogleDrive(
  blob: Blob,
  fileName: string,
  accessToken: string
): Promise<DriveUploadedFile> {
  const folderId = await findOrCreateP2k3Folder(accessToken);

  const metadata: Record<string, unknown> = {
    name: fileName,
    mimeType: PPTX_MIME,
    description: "Presentasi Rapat Komite K3 — PT. Fokus Jasa Mitra (Standar AK3U)",
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const boundary = `fjm_p2k3_boundary_${Date.now()}`;
  const metadataPart =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${PPTX_MIME}\r\n\r\n`;
  const closingPart = `\r\n--${boundary}--`;

  const multipartBody = new Blob([metadataPart, blob, closingPart], {
    type: `multipart/related; boundary=${boundary}`,
  });

  const response = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,createdTime",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    if (response.status === 401) {
      cachedAccessToken = null;
      throw new Error("Sesi Google Drive berakhir. Silakan masuk ulang dengan Google.");
    }
    throw new Error(`Gagal mengunggah ke Google Drive (${response.status}). ${errText}`);
  }

  return (await response.json()) as DriveUploadedFile;
}

export async function listSavedDrivePresentations(
  accessToken: string
): Promise<DriveUploadedFile[]> {
  const query = encodeURIComponent(`mimeType='${PPTX_MIME}' and trashed=false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=createdTime desc&pageSize=8&fields=files(id,name,webViewLink,createdTime)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
    }
    return [];
  }

  const data = (await res.json()) as { files?: DriveUploadedFile[] };
  return data.files ?? [];
}
