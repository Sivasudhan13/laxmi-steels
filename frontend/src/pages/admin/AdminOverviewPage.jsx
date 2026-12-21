import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  FolderTree,
  MessageSquareText,
  FileSpreadsheet,
  Users,
  Star,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await api.get('/dashboard/analytics');
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="h-28 animate-pulse rounded-xl bg-beige/60" />
        ))}
      </div>
    );
  }

  const c = data?.counts || {};
  const kpis = [
    { label: 'Total Products', value: c.totalProducts ?? 0, sub: `${c.activeProducts ?? 0} Active`, icon: Package },
    { label: 'Total Categories', value: c.totalCategories ?? 0, icon: FolderTree },
    { label: 'Total Enquiries', value: c.totalEnquiries ?? 0, sub: `${c.newEnquiries ?? 0} New`, icon: MessageSquareText },
    { label: 'Pending Quotations', value: c.pendingQuotations ?? 0, sub: `${c.approvedQuotations ?? 0} Accepted`, icon: FileSpreadsheet },
    { label: 'Completed Projects', value: c.completedProjects ?? 0, icon: Briefcase },
    { label: 'Total Customers', value: c.totalCustomers ?? 0, icon: Users },
    { label: 'Total Reviews', value: c.totalReviews ?? 0, icon: Star },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-charcoal/65">
          Real-time metrics from your LEXMI STEELS database.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-luxury p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-charcoal/60">{kpi.label}</span>
                <Icon className="h-4 w-4 text-champagne" />
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-charcoal">{kpi.value}</p>
              {kpi.sub && <p className="mt-1 text-[11px] text-bronze">{kpi.sub}</p>}
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-luxury p-6">
          <h2 className="font-serif text-xl font-semibold text-charcoal">Monthly Enquiries</h2>
          <div className="mt-4 h-64">
            {data?.monthlyEnquiries?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyEnquiries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE5DC" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="enquiries"
                    stroke="#B49A70"
                    fill="#B49A70"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-charcoal/50">
                No enquiry data yet to plot monthly trend.
              </div>
            )}
          </div>
        </div>

        <div className="card-luxury p-6">
          <h2 className="font-serif text-xl font-semibold text-charcoal">Enquiry Status Breakdown</h2>
          <div className="mt-4 h-64">
            {data?.statusBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE5DC" />
                  <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#242424" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-charcoal/50">
                No enquiries recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tables & Lists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-luxury p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Recent Enquiries</h2>
            <Link to="/admin/dashboard/enquiries" className="text-xs font-medium text-bronze hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 divide-y divide-charcoal/10">
            {data?.recentEnquiries?.length > 0 ? (
              data.recentEnquiries.map((enq) => (
                <div key={enq._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-charcoal">{enq.customerSnapshot?.name}</p>
                    <p className="text-xs text-charcoal/55">
                      {enq.enquiryId} • {formatDate(enq.createdAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-beige px-2.5 py-1 text-[11px] font-medium text-bronze">
                    {enq.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-charcoal/50">No enquiries yet.</p>
            )}
          </div>
        </div>

        <div className="card-luxury p-6">
          <h2 className="font-serif text-xl font-semibold text-charcoal">Most Viewed & Enquired Products</h2>
          <div className="mt-4 divide-y divide-charcoal/10">
            {data?.mostViewedProducts?.length > 0 ? (
              data.mostViewedProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium text-charcoal truncate pr-4">{p.name}</span>
                  <div className="flex shrink-0 gap-3 text-xs text-charcoal/65">
                    <span>{p.viewCount} views</span>
                    <span className="text-bronze font-medium">{p.enquiryCount} enq</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-charcoal/50">No product analytics yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities & Latest Reviews */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-luxury p-6">
          <h2 className="font-serif text-xl font-semibold text-charcoal flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-champagne" /> Recent Admin Activity
          </h2>
          <div className="mt-4 space-y-3">
            {data?.recentActivities?.length > 0 ? (
              data.recentActivities.map((act) => (
                <div key={act._id} className="text-xs border-l-2 border-champagne pl-3 py-0.5">
                  <p className="text-charcoal font-medium">{act.description}</p>
                  <p className="text-charcoal/50">{formatDate(act.createdAt)}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-charcoal/50">No recent activities.</p>
            )}
          </div>
        </div>

        <div className="card-luxury p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Latest Reviews</h2>
            <Link to="/admin/dashboard/reviews" className="text-xs font-medium text-bronze hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 divide-y divide-charcoal/10">
            {data?.latestReviews?.length > 0 ? (
              data.latestReviews.map((rev) => (
                <div key={rev._id} className="py-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-charcoal">{rev.customerName}</span>
                    <span className="text-bronze">{rev.status} ({rev.rating}★)</span>
                  </div>
                  <p className="mt-1 text-charcoal/70 line-clamp-1">{rev.reviewText}</p>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-charcoal/50">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
