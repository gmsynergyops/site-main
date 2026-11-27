import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@shared/lib/mongodb";
import { CallbackRequest } from "@features/callbacks/models/CallbackRequest";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, number } = body;

    if (!name || !number) {
      return NextResponse.json(
        { error: "Name and phone number are required." },
        { status: 400 }
      );
    }

    const callback = await CallbackRequest.create({
      name: name.trim(),
      number: number.trim(),
      status: "pending",
    });

    return NextResponse.json(
      { success: true, message: "Callback request registered", callback },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Callback submission error:", err);
    return NextResponse.json(
      { error: "Failed to submit callback request" },
      { status: 500 }
    );
  }
}
