"use client";

import { useParams } from "next/navigation";
import BlogForm from "../../../../components/admin/blog-form";

export default function AdminEditBlogPage() {
  const { id } = useParams();
  return <BlogForm mode="edit" blogId={id} />;
}
