import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {createAdminClient} from "@/lib/supabase/admin";

export const dynamic="force-dynamic";

async function admin(){
  const auth=await createClient();
  const {data:{user}}=await auth.auth.getUser();
  if(!user)return {response:NextResponse.json({error:"Sign in required."},{status:401})};
  const db=createAdminClient();
  const {data:profile}=await db.from("users").select("role").eq("auth_user_id",user.id).maybeSingle();
  if(profile?.role!=="admin")return {response:NextResponse.json({error:"Administrator access required."},{status:403})};
  return {db};
}

export async function POST(request:Request){
  try{
    const access=await admin();
    if("response" in access)return access.response;
    const body=await request.json();
    const profileId=typeof body.profileId==="string"?body.profileId:"";
    const mediaType=body.mediaType==="video"?"video":body.mediaType==="image"?"image":null;
    const contentType=typeof body.contentType==="string"?body.contentType:"";
    const fileSize=Number(body.fileSize);
    const clipDuration=Number(body.clipDurationSeconds||0);
    const allowedImage=["image/jpeg","image/png","image/webp"].includes(contentType);
    const allowedVideo=["video/mp4","video/webm","video/quicktime"].includes(contentType);
    if(!profileId||!mediaType)return NextResponse.json({error:"Select a partner and choose an image or video."},{status:400});
    if((mediaType==="image"&&!allowedImage)||(mediaType==="video"&&!allowedVideo))return NextResponse.json({error:"Unsupported media format. Use JPG, PNG, WebP, MP4, WebM or MOV."},{status:400});
    if(!Number.isFinite(fileSize)||fileSize<=0||fileSize>(mediaType==="video"?52428800:5242880))return NextResponse.json({error:mediaType==="video"?"Video must be no larger than 50 MB.":"Image must be no larger than 5 MB."},{status:400});
    if(mediaType==="video"&&(!Number.isFinite(clipDuration)||clipDuration<=0||clipDuration>30))return NextResponse.json({error:"The partner welcome video must be 30 seconds or shorter."},{status:400});
    const {data:partner,error:partnerError}=await access.db.from("users").select("id").eq("id",profileId).maybeSingle();
    if(partnerError||!partner)return NextResponse.json({error:"Partner account not found."},{status:404});
    const bucket="partner-website-media";
    const {data:existing,error:bucketError}=await access.db.storage.getBucket(bucket);
    if(bucketError||!existing){
      const {error:createError}=await access.db.storage.createBucket(bucket,{public:true,fileSizeLimit:52428800,allowedMimeTypes:["image/jpeg","image/png","image/webp","video/mp4","video/webm","video/quicktime"]});
      if(createError&&!/already exists/i.test(createError.message))return NextResponse.json({error:"Could not initialise partner media storage: "+createError.message},{status:500});
    }
    const extension=contentType==="image/png"?"png":contentType==="image/webp"?"webp":contentType==="video/mp4"?"mp4":contentType==="video/webm"?"webm":contentType==="video/quicktime"?"mov":"jpg";
    const path=profileId+"/"+crypto.randomUUID()+"."+extension;
    const {data:signedUpload,error:signedError}=await access.db.storage.from(bucket).createSignedUploadUrl(path,{upsert:false});
    if(signedError||!signedUpload)return NextResponse.json({error:"Could not authorise direct media upload: "+(signedError?.message||"Unknown storage error")},{status:500});
    return NextResponse.json({ok:true,path:signedUpload.path||path,token:signedUpload.token,mediaType});
  }catch(error){
    const message=error instanceof Error?error.message:"Unexpected media upload authorisation error.";
    return NextResponse.json({error:message},{status:500});
  }
}