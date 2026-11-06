/* Check-in Look */
// How each check-in answer looks: icon, colours and the headline.
import { CircleAlert, CircleCheck, CircleX, MapPinOff } from "lucide-react";

export const LOOK = {
  valid: { Icon: CircleCheck, box: "border-success/40 bg-success/10", text: "text-success", title: "Valid: let them in" },
  used: { Icon: CircleAlert, box: "border-warning/40 bg-warning/10", text: "text-warning", title: "Already used" },
  wrong_event: { Icon: MapPinOff, box: "border-warning/40 bg-warning/10", text: "text-warning", title: "Wrong event" },
  invalid: { Icon: CircleX, box: "border-danger/40 bg-danger/10", text: "text-danger", title: "Not a valid ticket" },
};
