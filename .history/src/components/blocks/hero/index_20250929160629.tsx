import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import HappyUsers from "./happy-users";
import HeroBg from "./bg";
import { Hero as HeroType } from "@/types/blocks/hero";
import Icon from "@/components/icon";
import { Link } from "@/i18n/navigation";
import AIFunctions from "@/components/blocks/ai-functions";
import { AIFunctions as AIFunctionsType } from "@/types/blocks/ai-functions";

export default function Hero({
  hero,
  aiFunctions,
}: {
  hero: HeroType;
  aiFunctions?: AIFunctionsType;
}) {
  if (hero.disabled) {
    return null;
  }

  const highlightText = hero.highlight_text;
  let texts = null;
  if (highlightText) {
    texts = hero.title?.split(highlightText, 2);
  }

  return (
    <>
      <HeroBg />
      <section className="py-24">
        <div className="container">
          {hero.show_badge && (
            <div className="flex items-center justify-center mb-8">
              <img
                src="/imgs/badges/phdaily.svg"
                alt="phdaily"
                className="h-10 object-cover"
              />
            </div>
          )}
          <div className="text-center">
            {hero.announcement && (
              <Link
                href={hero.announcement.url as any}
                className="mx-auto mb-3 inline-flex items-center gap-3 rounded-full border px-2 py-1 text-sm"
              >
                {hero.announcement.label && (
                  <Badge>{hero.announcement.label}</Badge>
                )}
                {hero.announcement.title}
              </Link>
            )}

            {texts && texts.length > 1 ? (
              <h1 className="mx-auto mb-3 mt-4 max-w-6xl text-balance text-4xl font-bold lg:mb-7 lg:text-7xl">
                {texts[0]}
                <span className="bg-linear-to-r from-primary via-primary to-primary bg-clip-text text-transparent">
                  {highlightText}
                </span>
                {texts[1]}
              </h1>
            ) : (
              <h1 className="mx-auto mb-3 mt-4 max-w-6xl text-balance text-4xl font-bold lg:mb-7 lg:text-7xl">
                {hero.title}
              </h1>
            )}

            <p
              className="m mx-auto max-w-3xl text-muted-foreground lg:text-xl"
              dangerouslySetInnerHTML={{ __html: hero.description || "" }}
            />
            {hero.buttons && (
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                {hero.buttons.map((item, i) => {
                  return (
                    <Link
                      key={i}
                      href={item.url as any}
                      target={item.target || ""}
                      className="flex items-center"
                    >
                      <Button
                        className="w-full"
                        size="lg"
                        variant={item.variant || "default"}
                      >
                        {item.icon && <Icon name={item.icon} className="" />}
                        {item.title}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            )}
            {hero.tip && (
              <p className="mt-8 text-md text-muted-foreground">{hero.tip}</p>
            )}
            {hero.show_happy_users && <HappyUsers />}
          </div>

          {/* AI Functions Integration */}
          {aiFunctions && (
            <div className="mt-16">
              <div className="max-w-6xl mx-auto">
                <div className="border rounded-md overflow-hidden bg-background shadow-sm">
                  {/* Controls */}
                  <div className="p-6 border-b bg-muted/10">
                    <div className="flex items-center gap-6 flex-wrap">
                      {/* Language Selection */}
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                          {aiFunctions.target_language || "Target Language"}
                        </span>
                        <select className="px-3 py-2 border rounded-md bg-background">
                          {aiFunctions.languages?.map((lang) => (
                            <option key={lang.value} value={lang.value}>
                              {lang.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Function Selection */}
                      <div className="flex-1 min-w-0">
                        <div className="flex gap-2">
                          {aiFunctions.functions?.map((func) => (
                            <button
                              key={func.value}
                              className="px-4 py-2 text-sm border rounded-md hover:bg-muted transition-colors"
                            >
                              {func.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Function Interface Preview */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Input
                        </label>
                        <textarea
                          className="w-full p-3 border rounded-md bg-background min-h-[120px] resize-none"
                          placeholder={
                            aiFunctions.rephraser?.placeholder ||
                            "Enter your text here..."
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Output
                        </label>
                        <div className="w-full p-3 border rounded-md bg-muted/50 min-h-[120px] text-muted-foreground">
                          AI-generated result will appear here...
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-center">
                      <Button size="lg" className="px-8">
                        Try AI Function
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
