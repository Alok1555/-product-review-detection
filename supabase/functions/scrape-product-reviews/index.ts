const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ReviewData {
  text: string;
  rating?: number;
  author?: string;
  date?: string;
}

interface ProductData {
  name: string;
  url: string;
  platform: string;
  overallRating?: number;
  totalReviews?: number;
  reviews: ReviewData[];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(
        JSON.stringify({ success: false, error: 'URL is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('FIRECRAWL_API_KEY');
    if (!apiKey) {
      console.error('FIRECRAWL_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl connector not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Format URL
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    console.log('Scraping product URL:', formattedUrl);

    // Detect platform
    const platform = detectPlatform(formattedUrl);
    console.log('Detected platform:', platform);

    // Scrape the product page with markdown for review extraction
    const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: formattedUrl,
        formats: ['markdown'],
        onlyMainContent: true,
        waitFor: 3000,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Firecrawl API error:', data);
      return new Response(
        JSON.stringify({ success: false, error: data.error || `Request failed with status ${response.status}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Scrape successful, processing data...');

    // Process the scraped data
    const productData = processScrapedData(data, formattedUrl, platform);

    return new Response(
      JSON.stringify({ success: true, data: productData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error scraping product:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to scrape product';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function detectPlatform(url: string): string {
  const urlLower = url.toLowerCase();
  if (urlLower.includes('amazon.')) return 'Amazon';
  if (urlLower.includes('flipkart.')) return 'Flipkart';
  if (urlLower.includes('ebay.')) return 'eBay';
  if (urlLower.includes('walmart.')) return 'Walmart';
  if (urlLower.includes('aliexpress.')) return 'AliExpress';
  if (urlLower.includes('bestbuy.')) return 'Best Buy';
  if (urlLower.includes('target.')) return 'Target';
  return 'Other';
}

function processScrapedData(data: any, url: string, platform: string): ProductData {
  const markdown = data.data?.markdown || data.markdown || '';
  const jsonData = data.data?.json || data.json || {};
  const metadata = data.data?.metadata || data.metadata || {};

  // Extract product name from metadata or JSON
  const productName = jsonData.product_name || 
                     jsonData.productName || 
                     jsonData.name ||
                     metadata.title || 
                     'Unknown Product';

  // Extract reviews from JSON data or parse from markdown
  let reviews: ReviewData[] = [];
  
  // Try to get reviews from structured JSON first
  if (jsonData.reviews && Array.isArray(jsonData.reviews)) {
    reviews = jsonData.reviews.map((r: any) => ({
      text: r.text || r.review || r.content || r.reviewText || '',
      rating: parseRating(r.rating || r.stars || r.star_rating),
      author: r.author || r.reviewer || r.name || r.userName || 'Anonymous',
      date: r.date || r.reviewDate || r.created_at || '',
    })).filter((r: ReviewData) => r.text && r.text.length > 10);
  }

  // If no structured reviews, extract from markdown
  if (reviews.length === 0 && markdown) {
    reviews = extractReviewsFromMarkdown(markdown);
  }

  // Extract overall rating
  const overallRating = parseRating(
    jsonData.overall_rating || 
    jsonData.overallRating || 
    jsonData.rating ||
    jsonData.averageRating
  );

  // Extract total reviews count
  const totalReviews = parseInt(
    jsonData.total_reviews || 
    jsonData.totalReviews || 
    jsonData.reviewCount ||
    jsonData.numReviews ||
    '0'
  ) || reviews.length;

  return {
    name: productName,
    url,
    platform,
    overallRating,
    totalReviews,
    reviews,
  };
}

function parseRating(value: any): number | undefined {
  if (value === undefined || value === null) return undefined;
  
  if (typeof value === 'number') {
    return Math.min(5, Math.max(0, value));
  }
  
  if (typeof value === 'string') {
    // Handle formats like "4.5 out of 5", "4.5/5", "4.5 stars"
    const match = value.match(/(\d+\.?\d*)/);
    if (match) {
      const num = parseFloat(match[1]);
      return Math.min(5, Math.max(0, num));
    }
  }
  
  return undefined;
}

function extractReviewsFromMarkdown(markdown: string): ReviewData[] {
  const reviews: ReviewData[] = [];
  
  // Split by common review separators
  const sections = markdown.split(/(?:#{1,3}\s*(?:Review|Customer Review|Verified Purchase)|---+|\*{3,})/i);
  
  for (const section of sections) {
    const trimmed = section.trim();
    if (trimmed.length > 50 && trimmed.length < 5000) {
      // Look for rating patterns
      const ratingMatch = trimmed.match(/(\d(?:\.\d)?)\s*(?:out of 5|\/5|stars?|⭐)/i);
      
      // Clean the text
      let text = trimmed
        .replace(/(\d(?:\.\d)?)\s*(?:out of 5|\/5|stars?|⭐)/gi, '')
        .replace(/^[•\-\*]\s*/gm, '')
        .trim();
      
      if (text.length > 30) {
        reviews.push({
          text: text.slice(0, 1000), // Limit review length
          rating: ratingMatch ? parseFloat(ratingMatch[1]) : undefined,
        });
      }
    }
  }
  
  return reviews.slice(0, 50); // Limit to 50 reviews
}
