import { useEffect } from "react";
import { useLocation } from "react-router";
import { usePrefs } from "../prefs";
import { seoForPath } from "../seo";

export default function Seo() {
  const { lang } = usePrefs();
  const { title, description } = seoForPath(useLocation().pathname, lang);

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  return null;
}
