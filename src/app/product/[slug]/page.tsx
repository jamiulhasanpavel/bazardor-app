import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth, isAuthConfigured } from "@/lib/auth";
import { formatPercent, formatPrice, getProduct, unitLabel } from "@/lib/products";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  if (!isAuthConfigured()) {
    redirect(`/signin?callbackUrl=${encodeURIComponent(`/product/${slug}`)}`);
  }

  const session = await getAuth().api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect(`/signin?callbackUrl=${encodeURIComponent(`/product/${slug}`)}`);
  }

  const product = await getProduct(slug);
  if (!product) notFound();

  const prices = product.markets.flatMap((market) => [market.min, market.max]);
  const minPrice = prices.length ? Math.min(...prices) : product.today;
  const maxPrice = prices.length ? Math.max(...prices) : product.today;
  const averagePrice = prices.length ? Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length) : product.today;
  return <main className="container detail-page">
    <div className="breadcrumb"><Link href="/">হোম</Link><span>/</span><Link href={`/category/${product.category}`}>{product.categoryNameBn}</Link><span>/</span><span>{product.nameBn}</span></div>
    <section className="detail-summary"><div className="detail-emoji">{product.image}</div><div className="detail-copy"><p className="eyebrow">আজকের বাজার প্রতিবেদন</p><h1>{product.nameBn}</h1><p>{product.description || `${product.nameBn} এর আজকের দাম ${product.change.dir === "up" ? "বেড়েছে" : product.change.dir === "down" ? "কমেছে" : "অপরিবর্তিত"}। সারা দেশের বাজারদর দেখে নিন।`}</p><div className="detail-tags"><Link href={`/category/${product.category}`}>{product.categoryIcon} {product.categoryNameBn}</Link><span>{unitLabel(product.unit)}</span></div></div><div className="detail-current-price"><span>আজকের গড় দাম</span><strong>{formatPrice(product.today)}</strong><small>টাকা / {unitLabel(product.unit)}</small><span className={`change-badge ${product.change.dir}`}>{product.change.dir === "up" ? "▲" : product.change.dir === "down" ? "▼" : "—"} {formatPercent(Math.abs(product.change.pct))}%</span></div></section>
    <section className="content-section detail-prices"><div className="section-heading"><div><h2>দামের সারসংক্ষেপ</h2><p>বিভিন্ন বাজারের আজকের দর অনুযায়ী</p></div></div><div className="price-summary-grid"><div><span>সর্বনিম্ন দাম</span><strong>{formatPrice(minPrice)} <small>টাকা</small></strong></div><div><span>সর্বোচ্চ দাম</span><strong>{formatPrice(maxPrice)} <small>টাকা</small></strong></div><div><span>গড় দাম</span><strong>{formatPrice(averagePrice)} <small>টাকা</small></strong></div></div></section>
    <section className="content-section bazaar-section"><div className="section-heading"><div><h2>বাজারভিত্তিক আজকের দাম</h2><p>বিভিন্ন বাজারের দামের তুলনা</p></div><span className="section-pill">{product.markets.length}টি বাজার</span></div><div className="market-table-wrap"><table className="market-table"><thead><tr><th>বাজার</th><th>বিভাগ</th><th>সর্বনিম্ন</th><th>সর্বোচ্চ</th></tr></thead><tbody>{product.markets.map((market) => <tr key={`${market.market}-${market.division}`}><td><span className="market-pin">⌖</span>{market.market}</td><td>{market.division}</td><td>{formatPrice(market.min)} টাকা</td><td><strong>{formatPrice(market.max)} টাকা</strong></td></tr>)}</tbody></table></div></section>
  </main>;
}
