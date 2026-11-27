'use client';

import { CalendarCheck, Hospital, MapPin, Search as SearchIcon, Stethoscope, Syringe } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { GiFirstAidKit } from 'react-icons/gi';
import { useLocale } from 'next-intl';
import { useDepartmentsData } from '@features/departments/data/cms-json/useDepartmentsData';
import { useCentersData } from '@features/departments/data/cms-json/useCentersData';
import { useDoctorsData } from '@features/doctors/data/cms-json/useDoctorsData';
import { CONTACT_INFO } from '@features/contact/data/contactData';

type SearchCategory = 'all' | 'doctors' | 'departments' | 'services' | 'locations';
type SortBy = 'relevance' | 'experience' | 'availability';

interface SearchResult {
    id: string;
    type: SearchCategory;
    title: string;
    specialty?: string;
    experience?: number;
    availability?: string;
    location?: string;
    description: string;
    imageUrl?: string;
    url: string;
}

const HospitalSearchPage = () => {
    const locale = useLocale();
    const departments = useDepartmentsData();
    const { getPage } = useCentersData();
    const { doctors: staticDoctors } = useDoctorsData();

    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<SearchCategory>('all');
    const [sortBy, setSortBy] = useState<SortBy>('relevance');
    const [apiDoctors, setApiDoctors] = useState<any[] | null>(null);

    useEffect(() => {
        let active = true;
        fetch('/api/doctors')
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (active && Array.isArray(data?.doctors) && data.doctors.length > 0) {
                    setApiDoctors(data.doctors);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const hospitalData = useMemo<SearchResult[]>(() => {
        const items: SearchResult[] = [];

        // 1. Live Doctors (MongoDB /api/doctors with static fallback)
        if (apiDoctors && apiDoctors.length > 0) {
            apiDoctors.forEach((doc, idx) => {
                const name = (locale === 'hi' ? doc.nameHi || doc.nameEn : doc.nameEn) || 'Doctor';
                const dept = (locale === 'hi' ? doc.departmentHi || doc.departmentEn : doc.departmentEn) || '';
                const qual = (locale === 'hi' ? doc.qualificationHi || doc.qualificationEn : doc.qualificationEn) || '';
                const expNum = parseInt(String(doc.experienceYears || '10'), 10) || 10;
                const availText = Array.isArray(doc.availability) && doc.availability.length > 0
                    ? `${doc.availability[0].day}: ${locale === 'hi' ? doc.availability[0].timeHi || doc.availability[0].timeEn : doc.availability[0].timeEn}`
                    : undefined;

                items.push({
                    id: `doc-${doc._id || idx}`,
                    type: 'doctors',
                    title: name,
                    specialty: dept,
                    experience: expNum,
                    availability: availText,
                    description: qual || dept,
                    imageUrl: doc.image || '/doctors/fallback-male-doctor.png',
                    url: `/doctors/all?search=${encodeURIComponent(name)}`,
                });
            });
        } else {
            staticDoctors.forEach((doc) => {
                const expNum = parseInt(String(doc.experience || '10'), 10) || 10;
                items.push({
                    id: `doc-static-${doc.id}`,
                    type: 'doctors',
                    title: doc.name,
                    specialty: doc.department,
                    experience: expNum,
                    availability: doc.availability?.[0] ? `${doc.availability[0].day}: ${doc.availability[0].time}` : undefined,
                    description: doc.qualification || doc.department,
                    imageUrl: doc.image,
                    url: `/doctors/all?search=${encodeURIComponent(doc.name)}`,
                });
            });
        }

        // 2. Departments & Services
        departments.forEach((dept) => {
            items.push({
                id: `dept-${dept.id}`,
                type: 'departments',
                title: dept.name,
                description: dept.heroSubtitle || dept.heroTitle || dept.name,
                imageUrl: dept.heroImage,
                url: `/services/${dept.slug}`,
            });
        });

        // 3. Key Hospital Services
        items.push(
            {
                id: 'svc-emergency',
                type: 'services',
                title: '24x7 Emergency & Trauma Care',
                availability: '24x7',
                description: 'Round-the-clock emergency, ICU, and critical care services in Gorakhpur.',
                url: '/patient-care/emergency',
            },
            {
                id: 'svc-specialized',
                type: 'services',
                title: 'Specialized Clinical Services',
                description: 'Advanced radiation oncology, modular OTs, dialysis, and critical care.',
                url: '/services/specialized-services',
            },
            {
                id: 'svc-insurance',
                type: 'services',
                title: 'TPA & Cashless Insurance (Ayushman Bharat)',
                description: 'Cashless hospitalization and dedicated TPA insurance desk support.',
                url: '/patient-care/insurance',
            }
        );

        // 4. Hospital Centers & Locations
        const networkPage = getPage('network');
        const centersList = networkPage?.centers || [];
        centersList.forEach((center) => {
            items.push({
                id: `loc-${center.id}`,
                type: 'locations',
                title: center.name,
                location: center.shortName,
                description: `${center.address} — ${center.description}`,
                url: '/centers/network',
            });
        });

        return items;
    }, [apiDoctors, staticDoctors, departments, getPage, locale]);

    const results = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = hospitalData.filter((item) => {
            const matchesSearch =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                (item.specialty && item.specialty.toLowerCase().includes(q));
            const matchesCategory = category === 'all' || item.type === category;
            return matchesSearch && matchesCategory;
        });

        if (sortBy === 'experience') {
            return [...filtered].sort((a, b) => (b.experience || 0) - (a.experience || 0));
        }
        if (sortBy === 'availability') {
            return [...filtered].sort((a, b) => (b.availability ? 1 : 0) - (a.availability ? 1 : 0));
        }
        return filtered;
    }, [hospitalData, searchQuery, category, sortBy]);

    const CategoryIcon = ({ type }: { type: SearchCategory }) => {
        const iconMap: Record<SearchCategory, React.ReactElement> = {
            all: <Hospital size={20} />,
            doctors: <Stethoscope size={20} />,
            departments: <GiFirstAidKit size={20} />,
            services: <Syringe size={20} />,
            locations: <MapPin size={20} />,
        };

        return (
            <div className="p-3 bg-indigo-50 rounded-full text-indigo-600 shrink-0">
                {iconMap[type]}
            </div>
        );
    };

    const ResultCard = ({ item }: { item: SearchResult }) => (
        <Link href={item.url} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="p-6 flex gap-4 items-start">
                {item.imageUrl ? (
                    <div className="relative w-20 h-20 shrink-0">
                        <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover rounded-lg"
                        />
                    </div>
                ) : (
                    <CategoryIcon type={item.type} />
                )}

                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1 truncate">{item.title}</h3>
                    {item.specialty && (
                        <p className="text-indigo-600 font-medium text-sm mb-1">{item.specialty}</p>
                    )}
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>

                    <div className="flex flex-wrap gap-2">
                        {item.experience && (
                            <span className="bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                                {item.experience}+ years experience
                            </span>
                        )}
                        {item.availability && (
                            <span className="bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                                {item.availability}
                            </span>
                        )}
                        {item.location && (
                            <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                                {item.location}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="bg-synergy-blue py-14 px-4">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-white font-display">
                        Find Doctors, Departments &amp; Services
                    </h1>

                    <div className="bg-white rounded-xl p-2 shadow-lg">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search for doctors, departments, or services..."
                                className="flex-1 p-3.5 text-base border-none rounded-xl focus:outline-hidden text-gray-800"
                            />
                            <div className="bg-synergy-blue text-white px-6 rounded-lg flex items-center text-sm font-semibold">
                                <SearchIcon size={18} className="mr-2" />
                                Search
                            </div>
                        </div>
                    </div>

                    {/* Quick Filters */}
                    <div className="mt-6 flex flex-wrap gap-3">
                        {(['all', 'doctors', 'departments', 'services', 'locations'] as SearchCategory[]).map((type) => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => setCategory(type)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                                    category === type ? 'bg-white text-synergy-blue' : 'bg-white/15 text-white hover:bg-white/25'
                                }`}
                            >
                                <CategoryIcon type={type} />
                                {{
                                    all: 'All',
                                    doctors: 'Doctors',
                                    departments: 'Departments',
                                    services: 'Services',
                                    locations: 'Locations',
                                }[type]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {results.length} results {searchQuery.trim() ? `for “${searchQuery.trim()}”` : 'available'}
                    </h2>

                    <div className="flex gap-4">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortBy)}
                            className="bg-white border rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-synergy-blue"
                        >
                            <option value="relevance">Relevance</option>
                            <option value="experience">Experience</option>
                            <option value="availability">Availability</option>
                        </select>
                    </div>
                </div>

                {/* Results Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                    {results.map((item) => (
                        <ResultCard key={item.id} item={item} />
                    ))}
                </div>

                {/* Emergency Help Banner */}
                <div className="mt-12 bg-rose-50 border-l-4 border-rose-600 p-6 rounded-lg">
                    <div className="flex items-center gap-4">
                        <CalendarCheck size={28} className="text-rose-600 shrink-0" />
                        <div>
                            <h3 className="text-lg font-semibold text-rose-800">24×7 Emergency Help</h3>
                            <p className="text-rose-700 text-sm">
                                Call for immediate assistance: {CONTACT_INFO.phoneNumbers.emergencyFormatted} · {CONTACT_INFO.phoneNumbers.primaryFormatted}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HospitalSearchPage;
