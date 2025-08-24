import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, sessionId, currentStep, step, userAgent, ip, domain } =
      body;

    // Validate required fields
    if (!userId || !sessionId || !currentStep || !step) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Missing required fields: userId, sessionId, currentStep, or step",
        },
        { status: 400 }
      );
    }

    // Get client IP if not provided
    let clientIp = ip;
    if (!clientIp) {
      const forwarded = req.headers.get("x-forwarded-for");
      const realIp = req.headers.get("x-real-ip");
      clientIp = forwarded?.split(",")[0] || realIp || "Unknown";
    }

    // Get domain if not provided
    let clientDomain = domain;
    if (!clientDomain) {
      const host = req.headers.get("host");
      clientDomain = host || "Unknown";
    }

    // Get user agent if not provided
    let clientUserAgent = userAgent;
    if (!clientUserAgent) {
      clientUserAgent = req.headers.get("user-agent") || "Unknown";
    }

    // Find existing conversion or create new one
    let conversion = await prisma.conversion.findFirst({
      where: {
        OR: [
          { userId: userId },
          {
            AND: [{ ip: clientIp }, { userId: userId }],
          },
        ],
        completed: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Create new conversion if none exists
    if (!conversion) {
      conversion = await prisma.conversion.create({
        data: {
          userId: userId,
          ip: clientIp,
          userAgent: clientUserAgent,
          domain: clientDomain,
          currentStep: currentStep,
          completed: false,
        },
      });
    } else {
      // Update existing conversion
      conversion = await prisma.conversion.update({
        where: { id: conversion.id },
        data: {
          currentStep: currentStep,
          updatedAt: new Date(),
        },
      });
    }

    // Create the conversion step
    const conversionStep = await prisma.conversionStep.create({
      data: {
        conversionId: conversion.id,
        stepType: step.stepType,
        data: step.data,
      },
    });

    // Check if this is a completion step
    if (
      currentStep === "completed" ||
      step.data?.action === "conversion_completed"
    ) {
      await prisma.conversion.update({
        where: { id: conversion.id },
        data: { completed: true },
      });
    }

    console.log(
      `Tracked ${step.stepType} event for conversion ${conversion.id}`
    );

    return NextResponse.json({
      success: true,
      conversionId: conversion.id,
      stepId: conversionStep.id,
      message: "Event tracked successfully",
    });
  } catch (error) {
    console.error("[CONVERSION_TRACK]", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "Internal Server Error: " +
          (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 }
    );
  }
}
