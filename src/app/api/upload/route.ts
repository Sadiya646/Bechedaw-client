import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ImgBB API key missing in .env.local" },
        { status: 500 }
      );
    }

    const imgbbForm = new FormData();
    imgbbForm.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: imgbbForm,
    });

    const data = await res.json();

    if (!res.ok || !data.success || !data.data?.url) {
      return NextResponse.json(
        { error: data.error?.message || "ImgBB upload failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({ url: data.data.url });
  } catch (err) {
    console.error("Upload API error:", err);
    return NextResponse.json(
      { error: "Server upload failed" },
      { status: 500 }
    );
  }
}