import { SharePost } from "@/components/shared/SharePost";

export function PromemoriaWhatsapp({ defaultText }: { defaultText: string }) {
  return <SharePost text={defaultText} />;
}
