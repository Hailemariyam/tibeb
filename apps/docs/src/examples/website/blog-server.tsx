import { BlogPage } from "@tibeb-ui/pages";
import { Label, LinkProvider, Switch } from "@tibeb-ui/ui";
import { useRef, useState } from "react";
import { categories, posts as allPosts, PreviewLink } from "./kuraz-content";

const PAGE_SIZE = 4;

interface Query {
  query: string;
  category: string | null;
  page: number;
}

/** Stands in for your API: filters and pages on the "server" after a delay. */
function fetchPosts({ query, category, page }: Query, fail: boolean) {
  return new Promise<{ posts: typeof allPosts; total: number }>((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        reject(new Error("The blog service didn't answer in time."));
        return;
      }
      const text = query.trim().toLowerCase();
      const matches = allPosts.filter(
        (post) =>
          (category === null || post.category === category) &&
          (text === "" || post.title.toLowerCase().includes(text)),
      );
      resolve({
        posts: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: matches.length,
      });
    }, 600);
  });
}

export default function BlogServerExample() {
  const [request, setRequest] = useState<Query>({ query: "", category: null, page: 1 });
  const [result, setResult] = useState({
    posts: allPosts.slice(0, PAGE_SIZE),
    total: allPosts.length,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fail, setFail] = useState(false);
  const next = useRef(request);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(0);

  const load = async (query: Query) => {
    setLoading(true);
    setError(null);
    const id = ++latest.current;
    try {
      const data = await fetchPosts(query, fail);
      if (id === latest.current) setResult(data);
    } catch (caught) {
      if (id === latest.current) setError((caught as Error).message);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  };

  // A search also resets the page, so changes arrive in pairs: merge them into one request,
  // and wait for a pause in typing before asking the server.
  const update = (patch: Partial<Query>) => {
    next.current = { ...next.current, ...patch };
    setRequest(next.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void load(next.current), "query" in patch ? 300 : 0);
  };

  return (
    <div className="grid w-full gap-2">
      <div className="flex items-center gap-2 px-4 pt-4 sm:px-6">
        <Switch id="blog-fail" checked={fail} onCheckedChange={setFail} />
        <Label htmlFor="blog-fail">Make the next request fail</Label>
      </div>
      <LinkProvider linkComponent={PreviewLink}>
        <BlogPage
          manual
          posts={result.posts}
          totalPosts={result.total}
          pageSize={PAGE_SIZE}
          categories={categories}
          query={request.query}
          category={request.category}
          page={request.page}
          onQueryChange={(query) => update({ query })}
          onCategoryChange={(category) => update({ category })}
          onPageChange={(page) => update({ page })}
          loading={loading}
          error={error}
          onRetry={() => void load(next.current)}
          locale="en-GB"
          labels={{
            title: "Server-side blog",
            description: "Search, categories and pages come from an API.",
          }}
        />
      </LinkProvider>
    </div>
  );
}
