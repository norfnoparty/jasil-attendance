const ALLOWED_MIME_TYPES: Record<string, string> = {
    "application/pdf": "pdf",
    "image/png": "png",
    "image/jpeg": "jpg",
};

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const DEFAULT_BUCKET = process.env.SUPABASE_LEAVE_BUCKET || "leave-documents";
const SIGNED_URL_EXPIRES_IN = 60 * 60 * 24; // 24 hours

export function validateUploadFile(
    file: File,
): { ok: true; ext: string } | { ok: false; error: string } {
    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
        return {
            ok: false,
            error: "Format file tidak valid. Hanya PDF, PNG, dan JPG yang diperbolehkan.",
        };
    }
    if (file.size === 0) {
        return { ok: false, error: "File kosong tidak dapat diunggah." };
    }
    if (file.size > MAX_FILE_SIZE) {
        return { ok: false, error: "Ukuran file melebihi batas maksimal 5MB." };
    }
    return { ok: true, ext };
}

export async function uploadLeaveDocument(file: File, userId: number) {
    const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error(
            "Konfigurasi SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di .env",
        );
    }

    const validation = validateUploadFile(file);
    if (!validation.ok) {
        throw new Error(validation.error);
    }

    const timestamp = Date.now();
    const filePath = `medical_leave_${userId}_${timestamp}.${validation.ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const uploadRes = await fetch(
        `${supabaseUrl}/storage/v1/object/${DEFAULT_BUCKET}/${filePath}`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${supabaseKey}`,
                apikey: supabaseKey,
                "Content-Type": file.type,
                "x-upsert": "false",
            },
            body: buffer,
        },
    );

    if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        throw new Error(`Gagal mengunggah ke Supabase Storage: ${errText}`);
    }

    const signRes = await fetch(
        `${supabaseUrl}/storage/v1/object/sign/${DEFAULT_BUCKET}/${filePath}`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${supabaseKey}`,
                apikey: supabaseKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ expiresIn: SIGNED_URL_EXPIRES_IN }),
        },
    );

    if (!signRes.ok) {
        const errText = await signRes.text();
        throw new Error(`Gagal membuat signed URL: ${errText}`);
    }

    const signData = (await signRes.json()) as {
        signedURL?: string;
        signedUrl?: string;
    };
    const relativeSigned = signData.signedURL || signData.signedUrl;
    if (!relativeSigned) {
        throw new Error("Signed URL tidak ditemukan pada respons Supabase");
    }

    const fileUrl = relativeSigned.startsWith("http")
        ? relativeSigned
        : `${supabaseUrl}/storage/v1${relativeSigned}`;

    return { path: filePath, fileUrl };
}
