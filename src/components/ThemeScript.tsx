import { themeInitScript } from "@/lib/theme/init-script";

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
