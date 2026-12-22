import {redirect} from "next/navigation";

// Leave, overtime and petty cash now have their own pages; old links and bookmarks land on the first.
export default function Page(){
  redirect("/hr/leave");
}
