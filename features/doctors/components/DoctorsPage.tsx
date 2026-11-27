"use client"
import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react'
import { useInView, motion, AnimatePresence } from 'framer-motion'
import { FaSearch, FaUserMd, FaFilter, FaCalendarAlt, FaClock, FaHospital, FaArrowRight } from 'react-icons/fa'
import { useDoctorsData, LocalizedDoctor } from '@features/doctors/data/cms-json/useDoctorsData'
import { ImageWithFallback } from '@shared/components/ImageWithFallback'
import { useRouter } from '@/i18n/navigation'
import { useSearchParams } from 'next/navigation'
import { useLocale } from 'next-intl'

interface ApiDoctor {
    order?: number;
    image?: string;
    isSenior?: boolean;
    availability?: Array<{ day: string; time?: string; timeEn?: string; timeHi?: string }>;
    nameEn: string;
    nameHi?: string;
    departmentEn: string;
    departmentHi?: string;
    qualificationEn?: string;
    qualificationHi?: string;
    experienceYears?: string;
    isActive?: boolean;
    status?: string;
    specialties?: string[];
}

function DoctorsPageContent() {
    const ref = useRef(null)
    const isInView = useInView(ref, { once: true, margin: "-100px" })
    const router = useRouter()
    const searchParams = useSearchParams()
    const locale = useLocale()
    const { pageHeader, doctors: staticDoctors } = useDoctorsData()
    const [dynamicDoctors, setDynamicDoctors] = useState<LocalizedDoctor[] | null>(null)

    useEffect(() => {
        let isMounted = true
        fetch("/api/doctors")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!isMounted) return
                if (data?.doctors && Array.isArray(data.doctors) && data.doctors.length > 0) {
                    const activeDocs = (data.doctors as ApiDoctor[])
                        .filter((d) => d.isActive !== false && d.status !== "draft")
                        .map((d, idx) => {
                            const rawExp = d.experienceYears || "10+";
                            const cleanYears = String(rawExp).replace(/\s*(years?|वर्ष).*$/i, "").trim() || "10+";
                            return {
                                id: d.order || idx + 1,
                                image: d.image || "/doctors/fallback-male-doctor.png",
                                isSenior: Boolean(d.isSenior),
                                availability: (d.availability || []).map((a) => ({
                                    day: a.day,
                                    time: locale === "hi" ? a.timeHi || a.timeEn || a.time || "" : a.timeEn || a.time || "10:00 AM - 5:00 PM",
                                })),
                                name: (locale === "hi" ? d.nameHi || d.nameEn : d.nameEn) || "Doctor",
                                department: (locale === "hi" ? d.departmentHi || d.departmentEn : d.departmentEn) || "General Medicine",
                                qualification: (locale === "hi" ? d.qualificationHi || d.qualificationEn : d.qualificationEn) || "",
                                experience: locale === "hi" ? `${cleanYears} वर्ष` : `${cleanYears} years`,
                                specialties: Array.isArray(d.specialties) ? d.specialties : [],
                            };
                        })
                    if (activeDocs.length > 0) {
                        setDynamicDoctors(activeDocs)
                    }
                }
            })
            .catch(() => {})

        return () => {
            isMounted = false
        }
    }, [locale])

    const doctors = dynamicDoctors || staticDoctors
    const { filterLabels, days: dayLabels } = pageHeader

    const handleBookAppointment = (doctor: LocalizedDoctor) => {
        const params = new URLSearchParams({
            doctor: doctor.name,
            department: doctor.department,
        })

        router.push(`/book-appointment?${params.toString()}`)
    }

    // Unique departments and specialties
    const departments = useMemo(() => [...new Set(doctors.map(doctor => doctor.department))], [doctors])
    const specialties = useMemo(() => {
        const set = new Set<string>()
        doctors.forEach((doctor) => {
            if (Array.isArray(doctor.specialties)) {
                doctor.specialties.forEach((spec) => {
                    if (spec && typeof spec === 'string' && spec.trim().length > 0) {
                        set.add(spec.trim())
                    }
                })
            }
        })
        return Array.from(set).sort()
    }, [doctors])
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    // Normalize medical spelling variations (US vs UK, common abbreviations, synonyms)
    const normalizeTerm = (str: string) => {
        if (!str) return ""
        return str
            .toLowerCase()
            .replace(/anaesthes/g, "anesthes")
            .replace(/gynaec/g, "gynec")
            .replace(/gynae/g, "gynec")
            .replace(/paediatr/g, "pediatr")
            .replace(/orthopaed/g, "orthoped")
            .replace(/ortho\b/g, "orthoped")
            .replace(/haemat/g, "hemat")
            .replace(/diagnostic imaging/g, "radiology")
            .replace(/radiodiagnosis/g, "radiology")
            .replace(/imaging/g, "radiology")
    }

    // Helper to calculate state derived from URL search parameters
    const initialFilters = useMemo(() => {
        const deptParam = searchParams.get("department")
        const searchParam = searchParams.get("search")
        const targetQuery = deptParam || searchParam

        if (!targetQuery) return { dept: "", search: "", show: false }

        const normQuery = normalizeTerm(targetQuery)
        const matchingDept = departments.find(dept => {
            const normDept = normalizeTerm(dept)
            return normDept === normQuery || normDept.includes(normQuery) || normQuery.includes(normDept)
        })

        if (matchingDept) {
            return { dept: matchingDept, search: "", show: true }
        }
        return { dept: "", search: targetQuery, show: false }
    }, [searchParams, departments])

    // State for filters
    const [searchTerm, setSearchTerm] = useState(initialFilters.search)
    const [selectedDepartment, setSelectedDepartment] = useState(initialFilters.dept)
    const [selectedSpecialty, setSelectedSpecialty] = useState("")
    const [selectedDay, setSelectedDay] = useState("")
    const [timeRange, setTimeRange] = useState("")
    const [showFilters, setShowFilters] = useState(initialFilters.show)

    // Sync state if searchParams change during client-side navigation
    const [prevSearchParams, setPrevSearchParams] = useState(searchParams)
    if (searchParams !== prevSearchParams) {
        setPrevSearchParams(searchParams)
        setSelectedDepartment(initialFilters.dept)
        setSearchTerm(initialFilters.search)
        if (initialFilters.show) setShowFilters(true)
    }

    // Filter doctors across name, department, qualification, and clinical specialties with normalization
    const filteredDoctors = doctors.filter(doctor => {
        const normSearch = normalizeTerm(searchTerm)
        const normSelectedDept = normalizeTerm(selectedDepartment)

        const docName = normalizeTerm(doctor.name)
        const docDept = normalizeTerm(doctor.department)
        const docQual = normalizeTerm(doctor.qualification || "")
        const docSpecialties = (doctor.specialties || []).map(s => normalizeTerm(s)).join(" ")

        const matchesSearch = normSearch === "" ||
            docName.includes(normSearch) ||
            docDept.includes(normSearch) ||
            docQual.includes(normSearch) ||
            docSpecialties.includes(normSearch)

        const matchesDepartment = normSelectedDept === "" ||
            docDept === normSelectedDept ||
            docDept.includes(normSelectedDept) ||
            normSelectedDept.includes(docDept)

        const matchesSpecialty = selectedSpecialty === "" ||
            (doctor.specialties && doctor.specialties.some(s => s.toLowerCase() === selectedSpecialty.toLowerCase())) ||
            doctor.department.toLowerCase().includes(selectedSpecialty.toLowerCase())

        const matchesDay = selectedDay === "" || doctor.availability.some(avail => avail.day === selectedDay)

        const matchesTime = timeRange === "" || doctor.availability.some(avail => {
            if (timeRange === "morning") {
                return avail.time.includes("AM") && !avail.time.includes("12:00 PM")
            } else if (timeRange === "afternoon") {
                return avail.time.includes("PM") && !avail.time.includes("AM")
            }
            return true
        })

        return matchesSearch && matchesDepartment && matchesSpecialty && matchesDay && matchesTime
    })

    // Animation variants
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    }

    return (
        <section
            ref={ref}
            className="min-h-screen w-full px-4 sm:px-6 lg:px-16 xl:px-24 py-12 md:py-20 bg-gray-50"
        >
            <div className='lg:p-10 md:p-8 p-6 rounded-3xl bg-white border-3 border-neutral-200 shadow-expanded'>
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                >
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-heading mb-2">
                        {pageHeader.title}
                    </h1>
                    <p className="text-lg text-gray-700 mb-8 max-w-4xl">
                        {pageHeader.subtitle}
                    </p>

                    {/* Search and Filter Bar */}
                    <div className="mb-12">
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="relative grow">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaSearch className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={pageHeader.searchPlaceholder}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50"
                            >
                                <FaFilter className="mr-2" />
                                {filterLabels.filters}
                            </button>
                        </div>

                        {/* Collapsible Filters */}
                        <AnimatePresence>
                            {showFilters && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6 bg-blue-50 rounded-lg mb-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">{filterLabels.department}</label>
                                            <select
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                value={selectedDepartment}
                                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                            >
                                                <option value="">{filterLabels.allDepartments}</option>
                                                {departments.map(dept => (
                                                    <option key={dept} value={dept}>{dept}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">{filterLabels.specialty}</label>
                                            <select
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                value={selectedSpecialty}
                                                onChange={(e) => setSelectedSpecialty(e.target.value)}
                                            >
                                                <option value="">{filterLabels.allSpecialties}</option>
                                                {specialties.map(spec => (
                                                    <option key={spec} value={spec}>{spec}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">{filterLabels.dayAvailable}</label>
                                            <select
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                value={selectedDay}
                                                onChange={(e) => setSelectedDay(e.target.value)}
                                            >
                                                <option value="">{filterLabels.anyDay}</option>
                                                {days.map(day => (
                                                    <option key={day} value={day}>{dayLabels[day] || day}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">{filterLabels.timeRange}</label>
                                            <select
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                value={timeRange}
                                                onChange={(e) => setTimeRange(e.target.value)}
                                            >
                                                <option value="">{filterLabels.anyTime}</option>
                                                <option value="morning">{filterLabels.morning}</option>
                                                <option value="afternoon">{filterLabels.afternoon}</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Doctors Grid */}
                    {filteredDoctors.length > 0 ? (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {filteredDoctors.map((doctor) => (
                                <motion.div
                                    key={doctor.id}
                                    variants={item}
                                    className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow flex flex-col h-full"
                                >
                                    <div className="relative h-64 w-full">
                                        <ImageWithFallback
                                            src={doctor.image}
                                            alt={doctor.name}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            fallbackSrc="/doctors/fallback-male-doctor.png"
                                        />
                                        {doctor.isSenior && (
                                            <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-semibold">
                                                {filterLabels.seniorDoctor}
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-6 flex flex-col grow">
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                                            {doctor.name}
                                        </h3>

                                        {doctor.qualification && (
                                            <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                                                {doctor.qualification.split('\n').map((line, i) => (
                                                    <span key={i}>
                                                        {line}
                                                        {i < doctor.qualification.split('\n').length - 1 && <br />}
                                                    </span>
                                                ))}
                                            </p>
                                        )}

                                        {/* Clinical Specialties Chips */}
                                        {doctor.specialties && doctor.specialties.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mb-3">
                                                {doctor.specialties.slice(0, 3).map((spec, sIdx) => (
                                                    <span
                                                        key={sIdx}
                                                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100"
                                                    >
                                                        {spec}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex items-center text-gray-600 mb-2">
                                            <FaHospital className="mr-2 text-gray-400" />
                                            <span>{doctor.department}</span>
                                        </div>

                                        <div className="flex items-center text-gray-600 mb-4">
                                            <FaUserMd className="mr-2 text-gray-400" />
                                            <span>{doctor.experience} {filterLabels.experience}</span>
                                        </div>

                                        {/* Availability */}
                                        <div className="border-t border-gray-200 pt-4 mb-6">
                                            <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                                                <FaCalendarAlt className="mr-2 text-blue-500" />
                                                {filterLabels.availability}
                                            </h4>
                                            <ul className="space-y-2">
                                                {doctor.availability.map((avail, i) => (
                                                    <li key={i} className="flex items-center text-sm text-gray-600">
                                                        <FaClock className="mr-2 text-gray-400" />
                                                        <span className="font-medium">{dayLabels[avail.day] || avail.day}:</span>
                                                        <span className="ml-1">{avail.time}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* CTA Button - Pushed to Bottom */}
                                        <div className="mt-auto">
                                            <button
                                                type="button"
                                                onClick={() => handleBookAppointment(doctor)}
                                                className="w-full flex items-center justify-center px-4 py-2 bg-linear-to-tl from-synergy-pink to-fuchsia-300 from-40% shadow-blob text-white rounded-lg transition-colors cursor-pointer"
                                            >
                                                {filterLabels.bookAppointment}
                                                <FaArrowRight className="ml-2" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-16"
                        >
                            <div className="text-gray-400 text-6xl mb-4">
                                <FaUserMd />
                            </div>
                            <h3 className="text-xl font-medium text-gray-700 mb-2">{filterLabels.noDoctorsFound}</h3>
                            <p className="text-gray-500">{filterLabels.adjustFilters}</p>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </section>
    )
}

export const DoctorsPage = () => {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading Doctors...</div>}>
            <DoctorsPageContent />
        </Suspense>
    )
}
