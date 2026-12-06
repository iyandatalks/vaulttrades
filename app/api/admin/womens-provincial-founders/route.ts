import { NextRequest,NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
async function requireAdmin(){
 const auth=await createClient();const {data:{user}}=await auth.auth.getUser();
 if(!user)return {error:NextResponse.json({error:"UNAUTHENTICATED"},{status:401})};
 const db=createServiceClient();const {data:profile}=await db.from("users").select("id,role").eq("auth_user_id",user.id).maybeSingle();
 if(profile?.role!=="admin")return {error:NextResponse.json({error:"FORBIDDEN"},{status:403})};
 return {db};
}
export async function GET(){
 const auth=await requireAdmin();if("error" in auth)return auth.error;
 const {data,error}=await auth.db.from("womens_provincial_founders_leads")
  .select("id,created_at,full_name,email,cellphone,partner_category,country,province,contribution_amount,payment_status,payment_reference,payment_confirmed_at,source_host,referral_code")
  .order("created_at",{ascending:false}).limit(500);
 if(error)return NextResponse.json({error:"LEADS_LOAD_FAILED"},{status:500});
 return NextResponse.json({leads:data||[]});
}
export async function PATCH(req:NextRequest){
 const auth=await requireAdmin();if("error" in auth)return auth.error;
 const body=await req.json().catch(()=>({}));
 if(typeof body.id!=="string"||!["paid","pending","failed","refunded","review"].includes(body.paymentStatus))
  return NextResponse.json({error:"INVALID_UPDATE"},{status:400});
 const {data:existing,error:lookupError}=await auth.db.from("womens_provincial_founders_leads")
  .select("id,payment_status,partner_category,province").eq("id",body.id).maybeSingle();
 if(lookupError||!existing)return NextResponse.json({error:"LEAD_NOT_FOUND"},{status:404});
 const patch:Record<string,unknown>={payment_status:body.paymentStatus};
 if(body.paymentStatus==="paid"){patch.payment_confirmed_at=new Date().toISOString();patch.payment_reference=String(body.paymentReference||"").trim()||null;}
 else patch.payment_confirmed_at=null;
 const {data,error}=await auth.db.from("womens_provincial_founders_leads").update(patch).eq("id",body.id).select("id,payment_status").single();
 if(error){
  const full=String(error.message||"").includes("No founding positions remain");
  return NextResponse.json({error:full?"No founding positions remain in this province or category.":"LEAD_UPDATE_FAILED"},{status:full?409:500});
 }
 return NextResponse.json({lead:data});
}
