import { NextRequest, NextResponse } from "next/server";
import { callPoeModel } from "@/lib/poe";
import { ModelTaskType, RoleKey } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    role: RoleKey;
    taskType: ModelTaskType;
    input: string;
  };

  try {
    const result = await callPoeModel(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Poe request failed" },
      { status: 500 }
    );
  }
}
