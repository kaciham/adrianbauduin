import { NextResponse } from "next/server";
import { fetchGoogleReviews } from "@/lib/google-reviews";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const reviews = await fetchGoogleReviews();

    return NextResponse.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("[sync-reviews] Error:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des avis" },
      { status: 500 }
    );
  }
}
