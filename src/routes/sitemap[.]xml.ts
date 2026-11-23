import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapStaticPaths, sitemapXML, type SitemapEntry } from "@/lib/sitemap";

const BASE_URL = "https://page.ma";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        // Anonymous, published-only, paginated source. Never substitute example rows.
        const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'];
        if(!url||!key)return new Response('Agency sitemap source unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
        const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
        for(let offset=0;;offset+=500){
          const {data,error}=await db.from('agencies').select('slug').eq('published',true).order('slug').range(offset,offset+499);
          if(error)return new Response('Agency sitemap source unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
          for(const row of data??[]){const slug=encodeURIComponent(String(row.slug));entries.push({path:`/services/${slug}`},{path:`/ar/services/${slug}`});}
          if(!data||data.length<500)break;
        }
        if (entries.length === 0) {
          return new Response(
            'No pages are included in this sitemap. Check route decisions and ancestor exclusions. Setting "exclude-subtree" on the root excludes the entire site.',
            { status: 404, headers: { "Cache-Control": "no-store" } },
          );
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
