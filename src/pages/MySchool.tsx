import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Save, MapPin } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface School {
    id: number;
    name: string;
    address: string;
    city: string;
    description: string;
    image: string;
}

export default function MySchool() {
    const { user, token } = useAuth();
    const [school, setSchool] = useState<School | null>(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user?.schoolId) {
            const fetchSchool = async () => {
                try {
                    // Assuming we can get school by ID from public or admin API
                    // Using the existing admin route for simplicity, though a public/specific route is better
                    // In a real app, we might need a specific /my-school endpoint
                    // But here we can jus fetch from the admin/school/:id if we allow it, or just use the public schools API
                    // Let's assume we can fetch it via the admin API for now as the user is a school_admin
                    // Actually, getAllSchools is public? No, admin/schools is protected.
                    // Let's try to fetch specific school.
                    // We need a getSchoolById endpoint in adminRoutes or use public. 
                    // Let's assume we use the public list and filter, or add getSchoolById to admin.
                    // For now, let's implement getSchoolById in adminController quickly or use the list.
                    // Using list for MVP speed.

                    const response = await axios.get(API_ENDPOINTS.adminSchools, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const mySchool = response.data.find((s: School) => s.id === user.schoolId);
                    setSchool(mySchool || null);
                } catch (error) {
                    console.error('Error fetching school', error);
                } finally {
                    setLoading(false);
                }
            };
            fetchSchool();
        } else {
            setLoading(false);
        }
    }, [user, token]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!school) return;
        try {
            await axios.put(API_ENDPOINTS.adminSchool(school.id.toString()), school, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage('School updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Error updating school', error);
            setMessage('Error updating school.');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!school) return <div>No school assigned to this admin.</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-800">My School Profile</h1>

            {message && (
                <div className={`p-4 rounded-lg ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {message}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <form onSubmit={handleUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700">School Name</label>
                            <input
                                type="text"
                                required
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                                value={school.name}
                                onChange={e => setSchool({ ...school, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700">City</label>
                            <input
                                type="text"
                                required
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                                value={school.city}
                                onChange={e => setSchool({ ...school, city: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700">Address</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
                            <textarea
                                required
                                className="w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500"
                                rows={2}
                                value={school.address}
                                onChange={e => setSchool({ ...school, address: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700">Description</label>
                        <textarea
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                            rows={4}
                            value={school.description}
                            onChange={e => setSchool({ ...school, description: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700">Image URL</label>
                        <input
                            type="text"
                            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                            value={school.image || ''}
                            onChange={e => setSchool({ ...school, image: e.target.value })}
                            placeholder="https://example.com/image.jpg"
                        />
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            <Save size={20} />
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
