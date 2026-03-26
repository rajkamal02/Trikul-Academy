import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Settings, CreditCard, DollarSign, Users, FileText } from 'lucide-react';
import { supabase } from '@/db/supabase';
import {
  getPaymentSettings,
  updatePaymentSettings,
  getAllSubjectPricing,
  upsertSubjectPricing,
  getAllPdfPricing,
  upsertPdfPricing,
  getAllStudentAccessOverrides,
  upsertStudentAccessOverride,
  getAllProfiles,
  getAllSubjects
} from '@/db/api';

export default function PaymentSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Payment Settings
  const [paymentEnabled, setPaymentEnabled] = useState(false);
  const [provider, setProvider] = useState('razorpay');
  const [upiId, setUpiId] = useState('');

  // Pricing Data
  const [subjects, setSubjects] = useState<any[]>([]);
  const [subjectPricing, setSubjectPricing] = useState<any[]>([]);
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [pdfPricing, setPdfPricing] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [accessOverrides, setAccessOverrides] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    // Load payment settings
    const settings = await getPaymentSettings();
    setPaymentEnabled(settings.enabled || false);
    setProvider(settings.provider || 'razorpay');
    setUpiId(settings.upi_id || '');

    // Load subjects and pricing
    const subjectsData = await getAllSubjects();
    setSubjects(subjectsData);
    const subjectPricingData = await getAllSubjectPricing();
    setSubjectPricing(subjectPricingData);

    // Load PDFs directly from Supabase
    const { data: pdfsData } = await supabase.from('pdfs').select('*').order('created_at', { ascending: false });
    setPdfs(pdfsData || []);
    const pdfPricingData = await getAllPdfPricing();
    setPdfPricing(pdfPricingData);

    // Load students and access overrides
    const studentsData = await getAllProfiles();
    setStudents(studentsData.filter((p: any) => p.role === 'student'));
    const overridesData = await getAllStudentAccessOverrides();
    setAccessOverrides(overridesData);

    setLoading(false);
  };

  const handleSaveSettings = async () => {
    setSaving(true);

    const success = await updatePaymentSettings({
      enabled: paymentEnabled,
      provider,
      upi_id: upiId,
      updated_at: new Date().toISOString()
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'Payment settings saved successfully',
      });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to save payment settings',
        variant: 'destructive',
      });
    }

    setSaving(false);
  };

  const handleToggleSubjectPaid = async (subjectId: string, isPaid: boolean) => {
    const existing = subjectPricing.find((p: any) => p.subject_id === subjectId);
    const success = await upsertSubjectPricing(subjectId, {
      is_paid: isPaid,
      price_inr: existing?.price_inr || 0,
      validity_days: existing?.validity_days || null
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'Subject pricing updated',
      });
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update subject pricing',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateSubjectPrice = async (subjectId: string, price: number, validityDays: number | null) => {
    const existing = subjectPricing.find((p: any) => p.subject_id === subjectId);
    const success = await upsertSubjectPricing(subjectId, {
      is_paid: existing?.is_paid || false,
      price_inr: price,
      validity_days: validityDays
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'Subject price updated',
      });
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update subject price',
        variant: 'destructive',
      });
    }
  };

  const handleTogglePdfPaid = async (pdfId: string, isPaid: boolean) => {
    const existing = pdfPricing.find((p: any) => p.pdf_id === pdfId);
    const success = await upsertPdfPricing(pdfId, {
      is_paid: isPaid,
      price_inr: existing?.price_inr || 0,
      access_type: existing?.access_type || 'download'
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'PDF pricing updated',
      });
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update PDF pricing',
        variant: 'destructive',
      });
    }
  };

  const handleUpdatePdfPrice = async (pdfId: string, price: number, accessType: string) => {
    const existing = pdfPricing.find((p: any) => p.pdf_id === pdfId);
    const success = await upsertPdfPricing(pdfId, {
      is_paid: existing?.is_paid || false,
      price_inr: price,
      access_type: accessType
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'PDF price updated',
      });
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update PDF price',
        variant: 'destructive',
      });
    }
  };

  const handleToggleStudentFreeAccess = async (studentId: string, isFreeAccess: boolean) => {
    const success = await upsertStudentAccessOverride(studentId, {
      is_free_access: isFreeAccess
    });

    if (success) {
      toast({
        title: 'Success',
        description: 'Student access updated',
      });
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update student access',
        variant: 'destructive',
      });
    }
  };

  const getSubjectPricingInfo = (subjectId: string) => {
    return subjectPricing.find((p: any) => p.subject_id === subjectId) || { is_paid: false, price_inr: 0 };
  };

  const getPdfPricingInfo = (pdfId: string) => {
    return pdfPricing.find((p: any) => p.pdf_id === pdfId) || { is_paid: false, price_inr: 0, access_type: 'download' };
  };

  const getStudentAccessInfo = (studentId: string) => {
    return accessOverrides.find((o: any) => o.student_id === studentId) || { is_free_access: false };
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading payment settings...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Payment & Subscription Settings</h1>
          <p className="text-muted-foreground mt-2">
            Manage payment system, pricing, and student access
          </p>
        </div>

        {/* Global Payment Toggle */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              <CardTitle>Global Payment System</CardTitle>
            </div>
            <CardDescription>
              Enable or disable the payment system. When disabled, all content is FREE for everyone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label className="text-base font-semibold">Payment System Status</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {paymentEnabled ? 'Enabled - Students must pay for marked content' : 'Disabled - All content is FREE'}
                </p>
              </div>
              <Switch
                checked={paymentEnabled}
                onCheckedChange={setPaymentEnabled}
              />
            </div>

            {paymentEnabled && (
              <>
                <div className="space-y-2">
                  <Label>Payment Provider</Label>
                  <Select value={provider} onValueChange={setProvider}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="razorpay">Razorpay</SelectItem>
                      <SelectItem value="cashfree">Cashfree</SelectItem>
                      <SelectItem value="payu">PayU</SelectItem>
                      <SelectItem value="phonepe">PhonePe PG</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Configure API keys in environment variables
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Fallback UPI ID (Optional)</Label>
                  <Input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="example@upi"
                  />
                  <p className="text-xs text-muted-foreground">
                    For manual UPI payments
                  </p>
                </div>
              </>
            )}

            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </CardContent>
        </Card>

        {/* Pricing Management Tabs */}
        <Tabs defaultValue="subjects" className="space-y-4">
          <TabsList>
            <TabsTrigger value="subjects">
              <DollarSign className="h-4 w-4 mr-2" />
              Subject Pricing
            </TabsTrigger>
            <TabsTrigger value="pdfs">
              <FileText className="h-4 w-4 mr-2" />
              PDF Pricing
            </TabsTrigger>
            <TabsTrigger value="students">
              <Users className="h-4 w-4 mr-2" />
              Student Access
            </TabsTrigger>
          </TabsList>

          {/* Subject Pricing */}
          <TabsContent value="subjects">
            <Card>
              <CardHeader>
                <CardTitle>Subject Pricing</CardTitle>
                <CardDescription>
                  Set pricing for subjects. Students must pay to access paid subjects.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Price (₹)</TableHead>
                      <TableHead>Validity (Days)</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.map((subject) => {
                      const pricing = getSubjectPricingInfo(subject.id);
                      return (
                        <TableRow key={subject.id}>
                          <TableCell className="font-medium">{subject.title}</TableCell>
                          <TableCell>
                            {pricing.is_paid ? (
                              <Badge>Paid</Badge>
                            ) : (
                              <Badge variant="secondary">Free</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={pricing.price_inr || 0}
                              onChange={(e) => handleUpdateSubjectPrice(subject.id, parseInt(e.target.value) || 0, pricing.validity_days)}
                              className="w-24"
                              min="0"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={pricing.validity_days || ''}
                              onChange={(e) => handleUpdateSubjectPrice(subject.id, pricing.price_inr, e.target.value ? parseInt(e.target.value) : null)}
                              className="w-24"
                              placeholder="Lifetime"
                              min="1"
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={pricing.is_paid}
                              onCheckedChange={(checked) => handleToggleSubjectPaid(subject.id, checked)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* PDF Pricing */}
          <TabsContent value="pdfs">
            <Card>
              <CardHeader>
                <CardTitle>PDF Pricing</CardTitle>
                <CardDescription>
                  Set pricing for PDFs. Control view and download access.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>PDF</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Price (₹)</TableHead>
                      <TableHead>Access Type</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pdfs.map((pdf) => {
                      const pricing = getPdfPricingInfo(pdf.id);
                      return (
                        <TableRow key={pdf.id}>
                          <TableCell className="font-medium">{pdf.title}</TableCell>
                          <TableCell>
                            {pricing.is_paid ? (
                              <Badge>Paid</Badge>
                            ) : (
                              <Badge variant="secondary">Free</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={pricing.price_inr || 0}
                              onChange={(e) => handleUpdatePdfPrice(pdf.id, parseInt(e.target.value) || 0, pricing.access_type)}
                              className="w-24"
                              min="0"
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={pricing.access_type || 'download'}
                              onValueChange={(value) => handleUpdatePdfPrice(pdf.id, pricing.price_inr, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="view">View</SelectItem>
                                <SelectItem value="download">Download</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={pricing.is_paid}
                              onCheckedChange={(checked) => handleTogglePdfPaid(pdf.id, checked)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Student Access */}
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Student Access Overrides</CardTitle>
                <CardDescription>
                  Grant free access to specific students or require payment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Access Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => {
                      const accessInfo = getStudentAccessInfo(student.id);
                      return (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.full_name}</TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>
                            {accessInfo.is_free_access ? (
                              <Badge variant="default">Free Access</Badge>
                            ) : (
                              <Badge variant="secondary">Paid Required</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={accessInfo.is_free_access}
                              onCheckedChange={(checked) => handleToggleStudentFreeAccess(student.id, checked)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}