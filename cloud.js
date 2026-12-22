(function(){
 const cfg=window.VYBE_SUPABASE_CONFIG||{};
 const ready=!!(window.supabase&&cfg.url&&cfg.publishableKey&&!cfg.url.includes("PASTE_")&&!cfg.publishableKey.includes("PASTE_"));
 const client=ready?window.supabase.createClient(cfg.url,cfg.publishableKey):null;
 window.VYBECloud={configured:ready,client,
  async signUp(email,password,displayName){if(!ready)throw new Error("Supabase ayarları yapılmamış.");const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:displayName}}});if(error)throw error;return data;},
  async signIn(email,password){if(!ready)throw new Error("Supabase ayarları yapılmamış.");const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;return data;},
  async signOut(){if(!ready)throw new Error("Supabase ayarları yapılmamış.");const {error}=await client.auth.signOut();if(error)throw error;},
  async user(){if(!ready)return null;const {data:{user},error}=await client.auth.getUser();if(error)throw error;return user;},
  async castVote(songId){if(!ready)throw new Error("Supabase ayarları yapılmamış.");const user=await this.user();if(!user)throw new Error("Oy vermek için önce giriş yapmalısın.");const {error}=await client.from("votes").insert({user_id:user.id,song_id:songId});if(error){if(error.code==="23505")throw new Error("Bu şarkıya zaten oy verdin.");throw error;}return true;},
  async voteCounts(){if(!ready)return{};const {data,error}=await client.from("votes").select("song_id");if(error)throw error;return(data||[]).reduce((a,v)=>(a[v.song_id]=(a[v.song_id]||0)+1,a),{});},
  async saveDisplayName(name){if(!ready)throw new Error("Supabase ayarları yapılmamış.");const user=await this.user();if(!user)throw new Error("Önce giriş yapmalısın.");const {error}=await client.from("profiles").update({display_name:name,updated_at:new Date().toISOString()}).eq("id",user.id);if(error)throw error;return true;},
  async getMyProfile(){if(!ready)return null;const user=await this.user();if(!user)return null;const {data,error}=await client.from("profiles").select("display_name,created_at,active_seconds").eq("id",user.id).single();if(error)throw error;return data;},
  async recordActivity(){if(!ready)return null;const user=await this.user();if(!user)return null;const {data,error}=await client.rpc("record_vybe_activity");if(error)throw error;return Number(data||0);}
 };
})();
