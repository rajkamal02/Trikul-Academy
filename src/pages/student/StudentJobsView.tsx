import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Briefcase, Calendar } from 'lucide-react';
import { getAllGovtJobCategoriesWithItems, getWebsiteSetting } from '@/db/api';
import type { GovtJobCategoryWithItems } from '@/types/types';

export default function StudentJobsView() {
  const { t, language } = useLanguage();
  const [categories, setCategories] = useState<GovtJobCategoryWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleEnabled, setModuleEnabled] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [categoriesData, settingValue] = await Promise.all([
        getAllGovtJobCategoriesWithItems(),
        getWebsiteSetting('enable_govt_jobs_module'),
      ]);
      setCategories(categoriesData);
      setModuleEnabled(settingValue === 'true');
    } catch (error) {
      console.error('Error loading govt jobs:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </StudentLayout>
    );
  }

  if (!moduleEnabled) {
    return (
      <StudentLayout>
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <Briefcase className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Module Not Available</h2>
          <p className="text-muted-foreground">
            The Latest Govt Jobs module is currently disabled.
          </p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Latest Govt Jobs</h1>
          <p className="text-muted-foreground">
            Browse latest government job notifications and apply directly
          </p>
        </div>

        {categories.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Briefcase className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Jobs Available</h3>
              <p className="text-muted-foreground">
                Check back later for new government job notifications
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {categories.map((category) => (
              <Card key={category.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    {language === 'hi' && category.name_hi
                      ? category.name_hi
                      : category.name_en}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!category.items || category.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No jobs available in this category
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {category.items.map((job) => (
                        <div
                          key={job.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex-1 space-y-1">
                            <h4 className="font-semibold">
                              {language === 'hi' && job.job_title_hi
                                ? job.job_title_hi
                                : job.job_title_en || job.job_title_hi}
                            </h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>
                                Published: {new Date(job.publish_date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <Button
                            onClick={() => window.open(job.official_link, '_blank')}
                            className="shrink-0"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Apply / View
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="bg-muted/50">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground text-center">
              ⚠️ Please verify all job details on the official website before applying. TRIKOL
              ACADEMY is not responsible for any changes or updates made by the recruiting
              authorities.
            </p>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
