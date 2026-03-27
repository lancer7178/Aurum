import AnimatedHome from "@/components/AnimatedHome";
import { getDictionary } from "@/app/dictionaries/getDictionary";

async function getGoldData() {
  const apiUrl = process.env.GOLD_API_URL || "https://www.goldapi.io/api/XAU/EGP";
  const apiKey = process.env.GOLD_API_KEY || "";

  const res = await fetch(apiUrl, {
    headers: {
      "x-access-token": apiKey,
    },
    next: { revalidate: 60 } // Revalidate every 60 seconds
  });
  
  if (!res.ok) {
    throw new Error("Failed to fetch gold data");
  }

  return res.json();
}

export default async function Home({ params }: { params: Promise<{ lang: "en" | "ar" }> }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  let goldData = null;
  let error = null;

  try {
    goldData = await getGoldData();
  } catch (err) {
    error = "Failed to load live data. Please try again later.";
    console.error(err);
  }

  return <AnimatedHome goldData={goldData} error={error} dict={dict.home} lang={lang} />;
}
