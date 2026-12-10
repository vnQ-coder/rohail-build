import { assistant } from "@/data/assistant";
import { readConfig } from "@/lib/ai/config";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy", description: `What happens to messages sent to ${assistant.name} and through the contact form.`, path: "/privacy" });

export default function PrivacyPage() {
  const config = readConfig(process.env);
  const saved = Boolean(config.databaseUrl || config.localDbDir);
  const points: [string, string][] = [
    [`What ${assistant.name} saves`, saved ? `Your messages and the replies, the time, a random conversation number and basic technical measurements of the reply. They are deleted after ${config.retentionDays} days.` : "Conversations are not saved on this site."],
    ["Who processes messages", `Many answers are fixed text from this site. Others are written with an AI model from OpenAI, which receives the conversation to produce the reply and your question to find the relevant portfolio material. This site asks OpenAI not to keep it as a stored response; OpenAI's own policies also apply.`],
    ["Limits", "To prevent abuse, requests are counted per visitor using a scrambled form of your network address. The saved conversation does not include it."],
    ["Contact form", "What you submit is emailed so that your inquiry can be answered."],
    ["Your choices", "Please leave out passwords and confidential material. To have a conversation deleted, send a request through the contact page with its rough date and what you asked. Clearing the chat window does not delete saved messages."],
  ];
  return (
    <section className="mx-auto w-full max-w-site px-gutter pb-24 pt-36 md:pt-48">
      <h1 className="font-display text-display font-bold uppercase leading-display tracking-hero">Privacy</h1>
      <dl className="mt-12 max-w-3xl divide-y divide-line border-y border-line">
        {points.map(([term, detail]) => (
          <div key={term} className="py-6">
            <dt className="font-display text-xl font-semibold uppercase">{term}</dt>
            <dd className="mt-3 text-muted">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
