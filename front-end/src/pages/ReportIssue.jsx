import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Send, CheckCircle, Clock, FileText, ChevronDown } from 'lucide-react';
import { reportAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const reportTypes = [
    { value: 'fake_product', label: 'Fake Product' },
    { value: 'scam', label: 'Scam/Fraud' },
    { value: 'non_delivery', label: 'Non-Delivery' },
    { value: 'damaged', label: 'Damaged Package' },
    { value: 'wrong_item', label: 'Wrong Item' },
    { value: 'driver_issue', label: 'Driver Issue' },
    { value: 'vendor_issue', label: 'Vendor Issue' },
    { value: 'other', label: 'Other' },
];

export default function ReportIssue() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [myReports, setMyReports] = useState([]);
    const [showReports, setShowReports] = useState(false);

    const [formData, setFormData] = useState({
        report_type: '',
        title: '',
        description: '',
    });

    useEffect(() => {
        if (user) {
            loadReports();
        }
    }, [user]);

    const loadReports = async () => {
        try {
            const response = await reportAPI.getReports();
            setMyReports(response.data || []);
        } catch (err) {
            console.error('Error loading reports:', err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            await reportAPI.createReport(formData);
            setSuccess(true);
            loadReports();
            setFormData({ report_type: '', title: '', description: '' });
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to submit report');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center animate-fadeIn">
                <div className="w-20 h-20 bg-[var(--success)]/20 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle size={40} className="text-[var(--success)]" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Report Submitted!</h2>
                <p className="text-[var(--text-secondary)] mb-6">We'll review your report and take action.</p>
                <button onClick={() => setSuccess(false)} className="btn-primary">
                    Submit Another Report
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--danger)]/20 text-[var(--danger)] flex items-center justify-center">
                    <AlertTriangle size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">Report Issue</h1>
                    <p className="text-[var(--text-secondary)]">Report violations or problems</p>
                </div>
            </div>

            {/* Report Form */}
            <form onSubmit={handleSubmit} className="card space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Issue Type</label>
                    <select
                        name="report_type"
                        value={formData.report_type}
                        onChange={handleChange}
                        className="input-field"
                        required
                    >
                        <option value="">Select issue type</option>
                        {reportTypes.map(({ value, label }) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="Brief title for your report"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        className="input-field resize-none"
                        rows={4}
                        placeholder="Describe the issue in detail..."
                        required
                    />
                </div>

                <button type="submit" className="w-full btn-primary flex items-center justify-center gap-2" disabled={loading}>
                    {loading ? <LoadingSpinner size="sm" /> : (
                        <>
                            <Send size={18} />
                            Submit Report
                        </>
                    )}
                </button>
            </form>

            {/* My Reports */}
            {user && myReports.length > 0 && (
                <div className="card">
                    <button
                        onClick={() => setShowReports(!showReports)}
                        className="flex items-center justify-between w-full"
                    >
                        <h2 className="font-semibold">My Reports ({myReports.length})</h2>
                        <ChevronDown size={20} className={`transform transition-transform ${showReports ? 'rotate-180' : ''}`} />
                    </button>

                    {showReports && (
                        <div className="mt-4 space-y-3">
                            {myReports.map((report) => (
                                <div key={report.id} className="p-3 bg-[var(--bg-secondary)] rounded-xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium">{report.title}</span>
                                        <span className={`px-2 py-1 text-xs rounded-full ${report.status === 'resolved' ? 'bg-[var(--success)]/20 text-[var(--success)]' :
                                                report.status === 'investigating' ? 'bg-[var(--warning)]/20 text-[var(--warning)]' :
                                                    report.status === 'dismissed' ? 'bg-[var(--danger)]/20 text-[var(--danger)]' :
                                                        'bg-[var(--accent)]/20 text-[var(--accent)]'
                                            }`}>
                                            {report.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <p className="text-sm text-[var(--text-secondary)]">
                                        {reportTypes.find((t) => t.value === report.report_type)?.label}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1 flex items-center gap-1">
                                        <Clock size={12} />
                                        {new Date(report.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Info Box */}
            <div className="card bg-[var(--accent)]/10 border border-[var(--accent)]/20">
                <div className="flex gap-3">
                    <FileText size={24} className="text-[var(--accent)] shrink-0" />
                    <div>
                        <h3 className="font-medium mb-1">How it works</h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                            Submit your report with details. Our team reviews all reports within 24-48 hours and takes appropriate action.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
