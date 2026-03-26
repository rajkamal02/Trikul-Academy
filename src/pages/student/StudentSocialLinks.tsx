import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ExternalLink, Link as LinkIcon } from 'lucide-react';
import { getEnabledSocialCategories } from '@/db/api';
import type { SocialMediaCategoryWithLinks } from '@/types/types';
import { BackButton } from '@/components/common/BackButton';

export default function StudentSocialLinks() {
  const [categories, setCategories] = useState<SocialMediaCategoryWithLinks[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    const data = await getEnabledSocialCategories();
    setCategories(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-5xl">
      <BackButton to="/student" label="Back to Dashboard" />
      
      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold flex items-center gap-2">
          <LinkIcon className="h-6 w-6 xl:h-8 xl:w-8" />
          Official Social Links
        </h1>
        <p className="text-sm xl:text-base text-muted-foreground mt-1">
          Connect with us on social media
        </p>
      </div>

      {categories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <LinkIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No social links available yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {categories.map((category) => (
            <Card key={category.id} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <CardTitle className="flex items-center gap-2 text-lg xl:text-xl">
                  <span className="text-2xl">{category.icon}</span>
                  {category.name}
                </CardTitle>
                <CardDescription>
                  {category.link_count || 0} {category.link_count === 1 ? 'link' : 'links'} available
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {category.links && category.links.length > 0 ? (
                  <div className="space-y-3">
                    {category.links.map((link) => (
                      <div
                        key={link.id}
                        className="flex flex-col @container border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm xl:text-base truncate">
                              {link.title}
                            </h3>
                            {link.description && (
                              <p className="text-xs xl:text-sm text-muted-foreground mt-1 line-clamp-2">
                                {link.description}
                              </p>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            asChild
                            className="shrink-0"
                          >
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1"
                            >
                              <span className="hidden @md:inline">Open</span>
                              <ExternalLink className="h-3 w-3 @md:h-4 @md:w-4" />
                            </a>
                          </Button>
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground truncate">
                          {link.url}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No links available in this category
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
