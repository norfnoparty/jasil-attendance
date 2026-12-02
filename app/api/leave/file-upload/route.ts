import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { uploadLeaveDocument, validateUploadFile } from "@/lib/file-upload";

export async function POST(req: NextRequest) {
    const user = await getServerSession();
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof File)) {
            return NextResponse.json(
                { error: "File wajib diunggah" },
                { status: 400 },
            );
        }

        const validation = validateUploadFile(file);
        if (!validation.ok) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 },
            );
        }

        const { fileUrl, path } = await uploadLeaveDocument(
            file,
            Number(user.id),
        );

        return NextResponse.json({ file_url: fileUrl, path }, { status: 201 });
    } catch (err) {
        const message =
            err instanceof Error ? err.message : "Gagal mengunggah file";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
