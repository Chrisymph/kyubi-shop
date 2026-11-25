import { getDB } from '@/lib/db';
import { Hero } from '@/components/Hero';
import { Catalog } from '@/components/Catalog';
import { HowItWorks } from '@/components/HowItWorks';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { products } = await getDB();
  return (
    <>
      <Hero products={products} />
      <Catalog products={products} />
      <HowItWorks />
    </>
  );
}
