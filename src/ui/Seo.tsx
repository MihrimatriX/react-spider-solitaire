import { useEffect } from "react";
import { useLocation } from "react-router";
import { seoForPath } from "../seo";

export default function Seo() {
  const { title, description } = seoForPath(useLocation().pathname);

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  return null;
}
