import BlogForm from "../../../../components/admin/blog-form";

export const metadata = {
  title: "New Blog Post · Jaanify Admin",
};

export default function AdminNewBlogPage() {
  return <BlogForm mode="create" />;
}
