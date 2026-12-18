import { NewsletterForm } from "@tibeb-ui/blocks";
import { BlogPage } from "@tibeb-ui/pages";
import { LinkProvider } from "@tibeb-ui/ui";
import { categories, featuredPost, posts, PreviewLink, wait } from "./kuraz-content";

export default function BlogExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <BlogPage
        posts={posts}
        featured={featuredPost}
        categories={categories}
        pageSize={6}
        locale="en-GB"
        footer={
          <div className="grid gap-4 rounded-2xl border bg-muted/50 p-6 sm:grid-cols-2 sm:items-center">
            <div className="grid gap-1">
              <h2 className="font-heading text-xl font-semibold">One email a month</h2>
              <p className="text-sm text-muted-foreground">
                The month's guides and product news. No spam.
              </p>
            </div>
            <NewsletterForm onSubscribe={() => wait(700)} />
          </div>
        }
      />
    </LinkProvider>
  );
}
