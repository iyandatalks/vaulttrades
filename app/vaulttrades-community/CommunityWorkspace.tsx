"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import CommunityCalendar from "@/app/member-portal/CommunityCalendar";
import "./community-workspace.css";

type Member = { auth_user_id: string; display_name: string; is_approved: boolean; username?: string | null; avatar_url?: string | null; email?: string | null; paymentStatus?: string; paidAt?: string | null; referralCode?: string | null };
type Announcement = { id: string; title: string; body: string; category: string; published_at: string | null; created_at: string };
type Post = { id: string; auth_user_id: string; display_name: string; category: string; title: string; body: string; deal_stage: string | null; moderation_status: string; participation_points: number; is_featured: boolean; created_at: string };
type Comment = { id: string; post_id: string; auth_user_id: string; display_name: string; body: string; created_at: string };
type Leader = { rank: number; display_name: string; verified_deals: number; new: number; contacted: number; qualified: number; converted: number; closed: number };
type ClassroomTopic = { id: string; title: string; content: string; youtube_url: string | null; sort_order: number; is_published: boolean; audience_type: "all_approved" | "all_partners" | "selected_partners"; allowed_auth_user_ids: string[]; created_at: string; updated_at: string };
type EligiblePartner = { auth_user_id: string; display_name: string; email: string | null; role: string | null };

const stageLabels: Record<string, string> = { new: "New", contacted: "Contacted", qualified: "Qualified", converted: "Converted", closed: "Closed" };

function youtubeEmbedUrl(raw: string | null | undefined) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace("www.", "");
    let videoId = "";
    if (host === "youtu.be") videoId = url.pathname.split("/").filter(Boolean)[0] || "";
    else if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
      const parts = url.pathname.split("/").filter(Boolean);
      const pathVideoId = ["embed", "shorts"].includes(parts[0] || "") ? parts[1] || "" : "";
      videoId = url.searchParams.get("v") || pathVideoId;
    }
    return /^[A-Za-z0-9_-]{6,}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}` : "";
  } catch { return ""; }
}

export default function CommunityWorkspace() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("feed");
  const [displayName, setDisplayName] = useState("");
  const [postCategory, setPostCategory] = useState("member_discussion");
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [classroomTopicId, setClassroomTopicId] = useState("");
  const [classroomTitle, setClassroomTitle] = useState("");
  const [classroomContent, setClassroomContent] = useState("");
  const [classroomYoutubeUrl, setClassroomYoutubeUrl] = useState("");
  const [classroomSortOrder, setClassroomSortOrder] = useState("0");
  const [classroomPublished, setClassroomPublished] = useState(true);
  const [classroomAudience, setClassroomAudience] = useState<"all_approved" | "all_partners" | "selected_partners">("all_approved");
  const [classroomPartnerIds, setClassroomPartnerIds] = useState<string[]>([]);

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/vaulttrades-community", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Community unavailable.");
      setData(result);
      if (result.member?.display_name) setDisplayName(result.member.display_name);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load the Community."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function submitAction(payload: Record<string, unknown>) {
    setBusy(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/vaulttrades-community", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The action could not be completed.");
      setMessage(result.message || "Saved.");
      await load();
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "The action could not be completed."); return false; }
    finally { setBusy(false); }
  }

  function requestAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAction({ action: "request_access", displayName });
  }
  function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAction({ action: "create_post", category: postCategory, title: postTitle, body: postBody }).then(ok => {
      if (ok) { setPostTitle(""); setPostBody(""); }
    });
  }
  function createDeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAction({ action: "create_post", category: "new_business_deal", title: postTitle, body: postBody }).then(ok => {
      if (ok) { setPostTitle(""); setPostBody(""); }
    });
  }
  function publishAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAction({ action: "admin_announcement", title: announcementTitle, body: announcementBody }).then(ok => {
      if (ok) { setAnnouncementTitle(""); setAnnouncementBody(""); }
    });
  }
  function createAdminPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAction({ action: "create_post", category: postCategory === "opportunity" ? "opportunity" : "general_discussion", title: postTitle, body: postBody }).then(ok => {
      if (ok) { setPostTitle(""); setPostBody(""); }
    });
  }

  const posts: Post[] = data?.posts ?? [];
  const announcements: Announcement[] = data?.announcements ?? [];
  const comments: Comment[] = data?.comments ?? [];
  const memberPosts = useMemo(() => posts.filter(post => post.category === "member_discussion" || post.category === "new_business_deal"), [posts]);
  const generalPosts = useMemo(() => posts.filter(post => post.category === "general_discussion" || post.category === "opportunity"), [posts]);
  const isAdmin = Boolean(data?.isAdmin);
  const isPartner = Boolean(data?.isPartner);
  const classroomTopics: ClassroomTopic[] = data?.classroomTopics ?? [];
  const eligiblePartners: EligiblePartner[] = data?.eligiblePartners ?? [];
  const selectedClassroomTopic = classroomTopics.find(topic => topic.id === classroomTopicId) || classroomTopics[0] || null;
  const classroomEmbed = youtubeEmbedUrl(selectedClassroomTopic?.youtube_url);

  if (loading) return <main className="vt-community-workspace"><div className="vt-cw-loading">Loading your Community workspace…</div></main>;
  if (error && !data) return <main className="vt-community-workspace"><div className="vt-cw-loading"><p>{error}</p><button onClick={() => void load()}>Try again</button></div></main>;

  if (!data?.approved) return (
    <main className="vt-community-workspace">
      <header className="vt-cw-header"><div><span>VAULTTRADES · PRIVATE COMMUNITY</span><h1>Request Community access.</h1><p>The Community is a moderated space for approved participants. Choose the display name other members will see; your account identity remains private.</p></div><Link href="/member-portal" className="vt-cw-back">Knowledge Base</Link></header>
      <form className="vt-cw-panel vt-cw-access-form" onSubmit={requestAccess}>
        <label>Preferred Community display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={48} minLength={2} required placeholder="Choose a name for the Community" /></label>
        <p>Your real account name and email are not shown to other Community members. An administrator must approve your access before you can view posts, sessions or the member directory.</p>
        <button disabled={busy}>{busy ? "Submitting…" : data?.member ? "Update request" : "Request access"}</button>
      </form>
      {message && <p className="vt-cw-message">{message}</p>}{error && <p className="vt-cw-error">{error}</p>}
    </main>
  );

  function renderPost(post: Post) {
    const postComments = comments.filter(comment => comment.post_id === post.id);
    const canComment = (isPartner || isAdmin) && (post.category === "member_discussion" || post.category === "new_business_deal");
    return <article className="vt-cw-post" key={post.id}>
      <div className="vt-cw-post-top"><div><span>{post.category === "new_business_deal" ? "NEW BUSINESS DEAL" : post.category.replaceAll("_", " ").toUpperCase()}</span><strong>{post.display_name}</strong></div><small>{new Date(post.created_at).toLocaleString("en-ZA")}</small></div>
      <h3>{post.title}</h3><p>{post.body}</p>
      {post.category === "new_business_deal" && <div className="vt-cw-deal-stage">Deal stage: <strong>{stageLabels[post.deal_stage || "new"] || post.deal_stage}</strong>{post.moderation_status === "pending" && <em> · Awaiting verification</em>}</div>}
      {post.moderation_status === "pending" && <div className="vt-cw-pending">Awaiting moderator approval</div>}
      {postComments.length > 0 && <div className="vt-cw-comments">{postComments.map(comment => <div key={comment.id}><strong>{comment.display_name}</strong><p>{comment.body}</p></div>)}</div>}
      {canComment && post.moderation_status === "approved" && <form className="vt-cw-comment-form" onSubmit={event => { event.preventDefault(); const body = commentDrafts[post.id] || ""; void submitAction({ action: "create_comment", postId: post.id, body }).then(ok => { if (ok) setCommentDrafts(current => ({ ...current, [post.id]: "" })); }); }}>
        <input value={commentDrafts[post.id] || ""} onChange={e => setCommentDrafts(current => ({ ...current, [post.id]: e.target.value }))} maxLength={3000} placeholder="Add to this member discussion…" />
        <button disabled={busy || !(commentDrafts[post.id] || "").trim()}>Comment</button>
      </form>}
      {isAdmin && post.moderation_status === "pending" && <div className="vt-cw-admin-actions"><button onClick={() => void submitAction({ action: "moderate_post", id: post.id, approved: true })}>Approve</button><button className="secondary" onClick={() => void submitAction({ action: "moderate_post", id: post.id, approved: false })}>Reject</button></div>}
      {isAdmin && post.category === "new_business_deal" && post.moderation_status === "approved" && <div className="vt-cw-admin-actions"><label>Verify deal stage<select value={post.deal_stage || "new"} onChange={e => void submitAction({ action: "moderate_post", id: post.id, approved: true, dealStage: e.target.value })}>{Object.entries(stageLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>}
    </article>;
  }

  return <main className="vt-community-workspace">
    <header className="vt-cw-header">
      <div><span>VAULTTRADES · PRIVATE COMMUNITY</span><h1>Community.</h1><p>Learn together. Share responsibly. Build business through verified progress.</p><div style={{display:"flex",alignItems:"center",gap:12,marginTop:14}}>{data.member?.avatar_url ? <img src={data.member.avatar_url} alt="Community profile" style={{width:48,height:48,borderRadius:"50%",objectFit:"cover",border:"2px solid rgba(212,166,55,.65)"}} /> : <span style={{width:48,height:48,borderRadius:"50%",display:"grid",placeItems:"center",background:"#202a3b",color:"#f0cf75",fontWeight:800,fontSize:18}}>{(data.member?.display_name || "V").slice(0,1).toUpperCase()}</span>}<div><small>Signed in as <strong>{data.member?.display_name || "VaultTrades Admin"}</strong></small>{data.member?.username && <div style={{fontSize:12,color:"#aeb8c9"}}>@{data.member.username}</div>}<small style={{display:"block",marginTop:2}}>Your account identity remains private to other members.</small></div></div></div>
      <div className="vt-cw-header-actions">{(isPartner || isAdmin) && <Link href="/member-portal" className="vt-cw-back">Knowledge Base</Link>}{isAdmin && <><Link href="/admin/access-management" className="vt-cw-back">Access & Partner Management</Link><span className="vt-cw-admin-tag">ADMINISTRATOR</span></>}</div>
    </header>

    <nav className="vt-cw-tabs">
      {[[ "feed", "Community Feed" ],[ "discussions", "Member Discussions" ],...(isPartner || isAdmin ? [[ "deals", "New Business Deals" ]] : []),[ "leaderboard", "Community Leaderboard" ],...(isPartner || isAdmin ? [[ "members", "Members" ],[ "sessions", "Sessions & Calendar" ],[ "classroom", "Classroom" ]] : []),...(isAdmin ? [[ "admin", "Administration" ]] : [])].map(([value,label]) => <button key={value} className={tab === value ? "active" : ""} onClick={() => setTab(value)}>{label}</button>)}
    </nav>

    {message && <p className="vt-cw-message">{message}</p>}{error && <p className="vt-cw-error">{error}</p>}

    {tab === "feed" && <section className="vt-cw-grid">
      <div className="vt-cw-main">
        <div className="vt-cw-section-heading"><div><span>COMMUNITY UPDATES</span><h2>Announcements & opportunities</h2></div></div>
        {announcements.length ? announcements.map(item => <article className="vt-cw-announcement" key={item.id}><span>{item.category.toUpperCase()}</span><h3>{item.title}</h3><p>{item.body}</p><small>{new Date(item.published_at || item.created_at).toLocaleString("en-ZA")}</small></article>) : <div className="vt-cw-empty">No announcements have been published yet.</div>}
        <div className="vt-cw-section-heading"><div><span>READ-ONLY COMMUNITY POSTS</span><h2>General discussion</h2><p>These posts are published by the Community team for everyone to read. Member replies are kept in the separate discussion area.</p></div></div>
        {generalPosts.length ? generalPosts.map(renderPost) : <div className="vt-cw-empty">No general discussion posts yet.</div>}
      </div>
      <aside className="vt-cw-side"><div className="vt-cw-panel"><span>YOUR COMMUNITY</span><h3>Trade with structure.</h3><p>Keep member discussion constructive. Protect private information and avoid posting account credentials, customer details or personal financial data.</p><button onClick={() => setTab("discussions")}>Join member discussions</button></div><div className="vt-cw-panel"><span>COMMUNITY LEADERBOARD</span><h3>Verified progress</h3>{(data.leaderboard || []).slice(0,5).map((row: Leader) => <div className="vt-cw-mini-rank" key={row.rank}><b>#{row.rank} {row.display_name}</b><small>{row.converted} converted · {row.qualified} qualified</small></div>)}{!data.leaderboard?.length && <p>No verified deals yet.</p>}<button className="ghost" onClick={() => setTab("leaderboard")}>View leaderboard</button></div></aside>
    </section>}

    {tab === "discussions" && <section className="vt-cw-column"><div className="vt-cw-section-heading"><div><span>APPROVED MEMBERS</span><h2>Member discussions</h2><p>Posts and comments are moderated before appearing to the Community. General discussion posts remain read-only.</p></div></div>
      {isPartner || isAdmin ? <form className="vt-cw-compose" onSubmit={createPost}><h3>Start a discussion</h3><label>Post type<select value={postCategory} onChange={e => setPostCategory(e.target.value)}><option value="member_discussion">Member discussion</option><option value="new_business_deal">New Business Deal</option></select></label><label>Title<input value={postTitle} onChange={e => setPostTitle(e.target.value)} required maxLength={140} /></label><label>Message<textarea value={postBody} onChange={e => setPostBody(e.target.value)} required minLength={5} maxLength={5000} rows={4} /></label><button disabled={busy}>Submit for moderation</button></form> : <div className="vt-cw-empty">You have read-only access to Member Discussions. Partner participation is available through the VaultTrades partnership programme.</div>}
      {memberPosts.length ? memberPosts.map(renderPost) : <div className="vt-cw-empty">No member discussions or business deals have been submitted yet.</div>}
    </section>}

    {tab === "deals" && <section className="vt-cw-column"><div className="vt-cw-section-heading"><div><span>BUSINESS DEVELOPMENT</span><h2>New Business Deals</h2><p>Record a new deal milestone without posting a customer's name, email, phone number or payment details. VaultTrades administrators verify deal stages before they count on the leaderboard.</p></div></div>
      <div className="vt-cw-deal-rules"><strong>How it works</strong><ol><li>Submit a deal record with a general title and product plan.</li><li>Administrators review and verify its stage.</li><li>Only approved, verified Converted deals count on the leaderboard.</li></ol></div>
      <form className="vt-cw-compose" onSubmit={createDeal}><h3>Submit a deal record</h3><label>Deal title<input value={postTitle} onChange={e => setPostTitle(e.target.value)} required maxLength={140} placeholder="e.g. Nexus Plus enquiry" /></label><label>Deal details<textarea value={postBody} onChange={e => setPostBody(e.target.value)} required maxLength={5000} rows={3} placeholder="Describe the deal stage without including personal customer details." /></label><button disabled={busy}>Submit deal for verification</button></form>
      {posts.filter(post => post.category === "new_business_deal").map(renderPost)}
    </section>}

    {tab === "leaderboard" && <section className="vt-cw-column"><div className="vt-cw-section-heading"><div><span>VERIFIED NEW BUSINESS DEALS</span><h2>Community leaderboard</h2><p>Rankings use administrator-verified New Business Deal stages, ordered by Converted, then Qualified, Contacted and New. General discussions, comments and journal/P&amp;L activity do not contribute to the business ranking.</p></div></div>
      <div className="vt-cw-rank-list">{(data.leaderboard || []).map((row: Leader) => <div key={row.rank}><b>#{row.rank}</b><strong>{row.display_name}</strong><span>{row.converted} converted · {row.qualified} qualified · {row.contacted} contacted · {row.new} new</span></div>)}</div>
      {!data.leaderboard?.length && <div className="vt-cw-empty">The leaderboard will populate when the first New Business Deal stage has been verified by an administrator.</div>}
    </section>}

    {tab === "members" && <section className="vt-cw-column"><div className="vt-cw-section-heading"><div><span>APPROVED PARTICIPANTS</span><h2>Community members</h2><p>Only approved participants can view this area. Member display names are shown; real account identities remain private.</p></div></div><div className="vt-cw-member-grid">{(data.members || []).map((item: Member) => <div key={item.auth_user_id}><span>{item.avatar_url ? <img src={item.avatar_url} alt="" style={{width:44,height:44,borderRadius:"50%",objectFit:"cover"}} /> : item.display_name.slice(0,1).toUpperCase()}</span><strong>{item.display_name}</strong>{item.username && <small>@{item.username}</small>}</div>)}</div>
      <div className="vt-cw-section-heading"><div><span>REAL EXPERIENCES & SUPPORTING RECORDS</span><h2>Testimonials and certificates</h2><p>Approved Community participants can review shared experiences and supporting records. Historical examples are not a promise of future results.</p></div></div>
      <div className="vt-cw-testimonials">{(data.testimonials || []).map((item: any) => <article key={item.id}><span>{item.product_code || "COMMUNITY EXPERIENCE"}</span><p>{item.testimonial}</p><strong>{item.display_name}</strong></article>)}</div>
      {!(data.testimonials || []).length && <div className="vt-cw-empty">Approved testimonials will appear here when available. Original trade and challenge certificates are reserved for this approved-participants area and will be added to the secure evidence library.</div>}
    </section>}

    {tab === "classroom" && <section className="vt-cw-classroom">
      <div className="vt-cw-section-heading"><div><span>VAULTTRADES LEARNING SPACE</span><h2>Classroom</h2><p>Select a topic from the left to open its learning material and video lesson.</p></div></div>
      <div className="vt-cw-classroom-layout">
        <aside className="vt-cw-classroom-sidebar">
          <div className="vt-cw-classroom-sidebar-head"><span>LESSON TOPICS</span><strong>{classroomTopics.filter(topic => topic.is_published).length} topics</strong></div>
          {classroomTopics.map((topic, index) => <button key={topic.id} type="button" className={selectedClassroomTopic?.id === topic.id ? "active" : ""} onClick={() => setClassroomTopicId(topic.id)}>
            <span className="vt-cw-classroom-number">{String(topic.sort_order).padStart(2, "0")}</span><span className="vt-cw-classroom-topic-name">{topic.title}{!topic.is_published && <small>DRAFT · ADMIN ONLY</small>}</span><span className="vt-cw-classroom-chevron">›</span>
          </button>)}
          {!classroomTopics.length && <p className="vt-cw-classroom-empty">No lessons have been added yet.</p>}
        </aside>
        <article className="vt-cw-classroom-content">
          {selectedClassroomTopic ? <>
            <div className="vt-cw-classroom-content-head"><span>CLASSROOM TOPIC</span><h3>{selectedClassroomTopic.title}</h3></div>
            {classroomEmbed ? <div className="vt-cw-classroom-video"><iframe src={classroomEmbed} title={selectedClassroomTopic.title + " video lesson"} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : <div className="vt-cw-classroom-video-placeholder"><span>VIDEO LESSON</span><strong>Video space</strong><p>A YouTube video will appear here when one is linked to this topic.</p></div>}
            <div className="vt-cw-classroom-lesson"><span>TOPIC CONTENT</span><div>{selectedClassroomTopic.content ? selectedClassroomTopic.content : "Learning content for this topic will be published here."}</div>{selectedClassroomTopic.youtube_url && <a href={selectedClassroomTopic.youtube_url} target="_blank" rel="noreferrer">Open video on YouTube ↗</a>}</div>
          </> : <div className="vt-cw-classroom-empty-main"><strong>Your classroom is ready.</strong><p>Lessons will appear here as the administrator adds topics.</p></div>}
        </article>
      </div>
      {isAdmin && <section className="vt-cw-classroom-admin">
        <div className="vt-cw-section-heading"><div><span>ADMINISTRATOR CONTROLS</span><h2>Manage Classroom topics</h2><p>Set the sequence number to control where each topic appears. Lower numbers appear first (for example, 00 before 01). Changing a number automatically reorders the learning journey. Existing lessons and materials are preserved.</p></div></div>
        <form className="vt-cw-compose" onSubmit={event => { event.preventDefault(); void submitAction({ action: "classroom_save", id: classroomTopicId || undefined, title: classroomTitle, content: classroomContent, youtubeUrl: classroomYoutubeUrl, sortOrder: classroomSortOrder, isPublished: classroomPublished, audienceType: classroomAudience, allowedAuthUserIds: classroomPartnerIds }).then(ok => { if (ok) { setClassroomTopicId(""); setClassroomTitle(""); setClassroomContent(""); setClassroomYoutubeUrl(""); setClassroomSortOrder("0"); setClassroomPublished(true); setClassroomAudience("all_approved"); setClassroomPartnerIds([]); } }); }}>
          <h3>{classroomTopicId ? "Edit topic" : "Add a new topic"}</h3>
          <label>Topic title<input value={classroomTitle} onChange={e => setClassroomTitle(e.target.value)} required minLength={2} maxLength={140} placeholder="e.g. Understanding market structure" /></label>
          <label>Topic content<textarea value={classroomContent} onChange={e => setClassroomContent(e.target.value)} maxLength={12000} rows={7} placeholder="Write the lesson notes and learning material for this topic…" /></label>
          <label>YouTube video link<input type="url" value={classroomYoutubeUrl} onChange={e => setClassroomYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /></label>
          <label>Who is eligible to view this topic?<select value={classroomAudience} onChange={e => setClassroomAudience(e.target.value as "all_approved" | "all_partners" | "selected_partners")}><option value="all_approved">All approved Community participants</option><option value="all_partners">All eligible partners and resellers</option><option value="selected_partners">Selected eligible partners only</option></select></label>
          {classroomAudience === "selected_partners" && <div className="vt-cw-classroom-partner-picker"><div><strong>Select eligible partners</strong><small>Only approved Community members with active partner or reseller eligibility are listed.</small></div>{eligiblePartners.length ? <div className="vt-cw-classroom-partner-list">{eligiblePartners.map(partner => <label key={partner.auth_user_id}><input type="checkbox" checked={classroomPartnerIds.includes(partner.auth_user_id)} onChange={e => setClassroomPartnerIds(current => e.target.checked ? [...current, partner.auth_user_id] : current.filter(id => id !== partner.auth_user_id))} /><span><strong>{partner.display_name}</strong><small>{partner.email || partner.role || "Eligible partner"} · {partner.role === "reseller" ? "Reseller" : "Partner"}</small></span></label>)}</div> : <p className="vt-cw-classroom-no-partners">There are currently no eligible approved partners to select.</p>}</div>}
          <div className="vt-cw-classroom-admin-fields"><label>Sequence number<input type="number" min="0" max="10000" step="1" value={classroomSortOrder} onChange={e => setClassroomSortOrder(e.target.value)} /><small>00 appears before 01; lower numbers are shown first.</small></label><label className="vt-cw-classroom-publish"><input type="checkbox" checked={classroomPublished} onChange={e => setClassroomPublished(e.target.checked)} /> Publish topic to Community</label></div>
          <div className="vt-cw-classroom-admin-actions"><button disabled={busy}>{busy ? "Saving…" : classroomTopicId ? "Save topic changes" : "Add topic to Classroom"}</button>{classroomTopicId && <button type="button" className="secondary" onClick={() => { setClassroomTopicId(""); setClassroomTitle(""); setClassroomContent(""); setClassroomYoutubeUrl(""); setClassroomSortOrder("0"); setClassroomPublished(true); setClassroomAudience("all_approved"); setClassroomPartnerIds([]); }}>Cancel edit</button>}</div>
        </form>
        {classroomTopics.length > 0 && <div className="vt-cw-classroom-manage-list">{classroomTopics.map(topic => <div key={topic.id}><div><strong><span className="vt-cw-classroom-number">{String(topic.sort_order).padStart(2, "0")}</span> · {topic.title}</strong><small>{topic.is_published ? "Published" : "Draft / archived"} · {topic.youtube_url ? "YouTube linked" : "No video link"}</small></div><div><button type="button" className="secondary" onClick={() => { setClassroomTopicId(topic.id); setClassroomTitle(topic.title); setClassroomContent(topic.content); setClassroomYoutubeUrl(topic.youtube_url || ""); setClassroomSortOrder(String(topic.sort_order)); setClassroomPublished(topic.is_published); setClassroomAudience(topic.audience_type || "all_approved"); setClassroomPartnerIds(topic.allowed_auth_user_ids || []); }}>Edit</button>{topic.is_published && <button type="button" className="secondary" onClick={() => { if (window.confirm("Archive this topic? Its content will be preserved and can be republished later.")) void submitAction({ action: "classroom_archive", id: topic.id }); }}>Archive</button>}</div></div>)}</div>}
      </section>}
    </section>}

    {tab === "sessions" && <section className="vt-cw-column vt-cw-sessions"><CommunityCalendar isAdmin={isAdmin} /></section>}

    {tab === "admin" && isAdmin && <section className="vt-cw-column">
      <div className="vt-cw-section-heading"><div><span>MEMBERSHIP RECONCILIATION</span><h2>Community access overview</h2><p>Live counts from member approvals and active product entitlements. Only VaultTrades administrators can see this dashboard.</p></div></div>
      <div className="vt-cw-reconciliation-grid">
        {[
          ["Total Community members", data.reconciliation?.totalCommunityMembers],
          ["Approved participants", data.reconciliation?.approvedParticipants],
          ["Exclusive section access", data.reconciliation?.exclusiveSectionAccess],
          ["Knowledge Base access", data.reconciliation?.knowledgeBaseAccess],
          ["Partnership members", data.reconciliation?.partnershipMembers],
          ["Awaiting access review", data.reconciliation?.awaitingReview],
        ].map(([label,value]) => <article key={String(label)}><span>{label}</span><strong>{Number(value ?? 0).toLocaleString()}</strong></article>)}
      </div>
      <div className="vt-cw-panel"><span>ACTIVE PLAN ENTITLEMENTS</span><h3>Access by plan</h3>
        {Object.entries(data.reconciliation?.planAccessCounts || {}).map(([plan,count]) => <div className="vt-cw-admin-row" key={plan}><strong>{plan.replaceAll("_"," ")}</strong><b>{count as number}</b></div>)}
        {!Object.keys(data.reconciliation?.planAccessCounts || {}).length && <p>No active product licences are currently recorded.</p>}
      </div>
    </section>}
    {tab === "admin" && isAdmin && <section className="vt-cw-grid"><div className="vt-cw-main">
      <form className="vt-cw-compose" onSubmit={publishAnnouncement}><h3>Publish a Community announcement</h3><label>Title<input value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} required maxLength={140} /></label><label>Announcement<textarea value={announcementBody} onChange={e => setAnnouncementBody(e.target.value)} required maxLength={5000} rows={4} /></label><button disabled={busy}>Publish announcement</button></form>
      <form className="vt-cw-compose" onSubmit={createAdminPost}><h3>Publish a read-only Community post</h3><label>Post category<select value={postCategory === "opportunity" ? "opportunity" : "general_discussion"} onChange={e => setPostCategory(e.target.value)}><option value="general_discussion">General discussion</option><option value="opportunity">Opportunity</option></select></label><label>Title<input value={postTitle} onChange={e => setPostTitle(e.target.value)} required maxLength={140} /></label><label>Post<textarea value={postBody} onChange={e => setPostBody(e.target.value)} required maxLength={5000} rows={4} /></label><button disabled={busy}>Publish post</button></form>
      <div className="vt-cw-section-heading"><div><span>MEMBER ACCESS</span><h2>Pending approval requests</h2></div></div>
      {(data.pendingMembers || []).map((item: Member) => <div className="vt-cw-admin-row" key={item.auth_user_id}><div><strong>{item.display_name}</strong><p>{item.email || "Email unavailable"} · Payment: <b>{item.paymentStatus === "paid" ? "VERIFIED PAID" : item.paymentStatus === "pending" ? "AWAITING PAYMENT" : item.paymentStatus === "refunded" ? "REFUNDED" : item.paymentStatus === "cancelled" ? "CANCELLED" : "NO MATCHING PAYMENT"}</b>{item.paidAt ? ` · Paid ${new Date(item.paidAt).toLocaleString("en-ZA")}` : ""}{item.referralCode ? ` · Partner ref: ${item.referralCode}` : ""}</p></div><div><button onClick={() => void submitAction({ action: "approve_member", authUserId: item.auth_user_id, displayName: item.display_name, approved: true })}>Approve</button><button className="secondary" onClick={() => void submitAction({ action: "approve_member", authUserId: item.auth_user_id, displayName: item.display_name, approved: false })}>Revoke</button></div></div>)}
      {!(data.pendingMembers || []).length && <div className="vt-cw-empty">No pending member requests.</div>}
      <div className="vt-cw-section-heading"><div><span>COMMENT MODERATION</span><h2>Pending comments</h2></div></div>
      {(data.pendingComments || []).map((item: Comment) => <div className="vt-cw-admin-row" key={item.id}><div><strong>{item.display_name}</strong><p>{item.body}</p></div><div><button onClick={() => void submitAction({ action: "moderate_comment", id: item.id, approved: true })}>Approve</button><button className="secondary" onClick={() => void submitAction({ action: "moderate_comment", id: item.id, approved: false })}>Reject</button></div></div>)}
      {!(data.pendingComments || []).length && <div className="vt-cw-empty">No pending comments.</div>}
    </div><aside className="vt-cw-side"><div className="vt-cw-panel"><span>MODERATION QUEUE</span><h3>Member submissions</h3>{(data.moderationQueue || []).map((post: Post) => <div className="vt-cw-mini-rank" key={post.id}><b>{post.title}</b><small>{post.display_name} · {post.category.replaceAll("_"," ")}</small><button onClick={() => void submitAction({ action: "moderate_post", id: post.id, approved: true })}>Approve post</button></div>)}{!(data.moderationQueue || []).length && <p>No posts awaiting moderation.</p>}</div></aside></section>}

    <footer className="vt-cw-footer"><span>VAULTTRADES COMMUNITY</span><p>Trade with structure. Manage risk. Execute with discipline.</p><Link href="/member-portal">Return to Knowledge Base ↗</Link></footer>
  </main>;
}
