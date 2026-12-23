import SiteHeader from "../SiteHeader";
import CartView from "./CartView";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShippingNotice";

export default function CartPage() {
  return (
    <div>
      <SiteHeader />
      <CartView holidayNoticeActive={isHolidayShippingNoticeActive()} />
    </div>
  );
}
