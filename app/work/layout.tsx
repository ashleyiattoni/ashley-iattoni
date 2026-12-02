import { BackToTop } from "@/components/case/back-to-top";

export default function WorkLayout({ children }: LayoutProps<"/work">) {
  return (
    <>
      {children}
      <BackToTop />
    </>
  );
}
