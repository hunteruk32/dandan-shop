import SiteHeader from "../SiteHeader";
import CheckoutForm from "./CheckoutForm";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShippingNotice";

export default function CheckoutPage() {
  return (
    <div>
      <SiteHeader />
      <CheckoutForm holidayNoticeActive={isHolidayShippingNoticeActive()} />
    </div>
  );
}
