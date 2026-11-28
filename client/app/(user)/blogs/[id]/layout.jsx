const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/blogs`;

const buildExcerpt = (html = "", maxLength = 160) => {
  const text = String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
};

const getBlog = async (identifier) => {
  try {
    const res = await fetch(`${API_URL}/${identifier}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.blog || null;
  } catch (error) {
    console.error("Unable to load blog metadata:", error.message);
    return null;
  }
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const blog = await getBlog(id);

  if (!blog) {
    return { title: "Blog | Techzuno" };
  }

  const title = blog.metaTitle?.trim() || blog.title || "Techzuno Blog";
  const description =
    blog.metaDescription?.trim() || buildExcerpt(blog.content);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: blog.blogImage ? [blog.blogImage] : undefined,
    },
  };
}

export default function BlogDetailLayout({ children }) {
  return children;
}
