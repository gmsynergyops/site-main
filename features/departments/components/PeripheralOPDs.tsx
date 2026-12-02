"use client"
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useOPD_Data } from '@features/website/data';
import { districts } from '@shared/types';
import { useState } from 'react';
import { DoctorCard } from '@features/doctors/components/DoctorCard';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useCentersData } from '@features/departments/data/cms-json/useCentersData';

// Helper function to get day order for sorting
const dayOrder: Record<string, number> = {
    'Monday': 1,
    'Tuesday': 2,
    'Wednesday': 3,
    'Thursday': 4,
    'Friday': 5,
    'Saturday': 6,
    'Sunday': 7
};

export function PeripheralOPD() {
    const locale = useLocale();
    const isHi = locale === 'hi';
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('All');
    const [sortConfig, setSortConfig] = useState<{
        key: 'day';
        direction: 'ascending' | 'descending';
    } | null>(null);

    const t = useTranslations('peripheralOPD');
    const { getPage } = useCentersData();
    const peripheralCms = getPage('peripheral-opd');
    const opdData = useOPD_Data();

    const handleSort = () => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === 'day' && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key: 'day', direction });
    };

    const filteredData = opdData.filter(opd => {
        const matchesSearch =
            opd.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            opd.doctors.some(doctor => doctor.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            opd.place.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDistrict =
            selectedDistrict === 'All' || opd.district === selectedDistrict;

        return matchesSearch && matchesDistrict;
    });

    // Apply sorting if sortConfig is not null
    const sortedData = [...filteredData];
    if (sortConfig !== null) {
        sortedData.sort((a, b) => {
            const dayA = dayOrder[a.day];
            const dayB = dayOrder[b.day];
            if (dayA < dayB) {
                return sortConfig.direction === 'ascending' ? -1 : 1;
            }
            if (dayA > dayB) {
                return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {peripheralCms?.heroTitle || t('title')}
                </h1>
                <p className="text-gray-600">
                    {peripheralCms?.heroSubtitle || t('subtitle')}
                </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <Input
                    placeholder={t('searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                />

                <Select onValueChange={(value) => setSelectedDistrict(value)}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder={t('filterPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                        {districts.map(district => (
                            <SelectItem key={district} value={district}>
                                {district}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-md border overflow-hidden">
                <Table>
                    <TableCaption>
                        {t('tableCaption', { count: filteredData.length })}
                    </TableCaption>
                    <TableHeader className="bg-gray-50">
                        <TableRow>
                            <TableHead>{t('tableHeaders.place')}</TableHead>
                            <TableHead>{t('tableHeaders.hospitalName')}</TableHead>
                            <TableHead>{t('tableHeaders.doctors')}</TableHead>
                            <TableHead>
                                <Button
                                    variant="ghost"
                                    onClick={handleSort}
                                    className="p-0 hover:bg-transparent"
                                >
                                    {t('tableHeaders.day')}
                                    <ArrowUpDown className="ml-2 h-4 w-4" />
                                </Button>
                            </TableHead>
                            <TableHead>{t('tableHeaders.time')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedData.map((opd) => (
                            <TableRow key={opd.id}>
                                <TableCell className="font-medium">{opd.place}</TableCell>
                                <TableCell className='flex flex-col gap-3'>
                                    <span className='text-xl font-semibold'>{opd.hospitalName}</span>
                                    {opd.hospitalAddressLink && (
                                        <Link href={opd.hospitalAddressLink} target='_blank' className='text-violet-700 hover:underline transition-all duration-500 underline-offset-2 ease-in-out'>
                                            {opd.hospitalAddress}
                                        </Link>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-row gap-2">
                                        {opd.doctors.map((doctor, index) => (
                                            <DoctorCard key={index} doctor={doctor} />
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell>{opd.day}</TableCell>
                                <TableCell>{opd.time}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {sortedData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    {t('noResults')}
                </div>
            )}

            <section
                aria-label={isHi ? "क्षेत्रीय पहुंच एवं सामान्य प्रश्न" : "Regional Coverage & Patient FAQs"}
                className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-5"
            >
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {isHi
                        ? "गोरखपुर, पूर्वांचल, बिहार एवं दिल्ली एनसीआर के मरीजों के लिए सिनर्जी हॉस्पिटल"
                        : "Synergy Hospital — Serving Purvanchal, UP, Western Bihar & Outstation Patients"}
                </h2>
                <div className="grid gap-4 md:grid-cols-3 text-sm text-slate-700 leading-relaxed">
                    <div className="rounded-xl bg-white p-4 border border-slate-100">
                        <h3 className="font-semibold text-slate-900 mb-1.5">
                            {isHi
                                ? "पूर्वांचल और यूपी में सबसे अच्छा कैंसर अस्पताल कौन सा है?"
                                : "Which is the best cancer & super speciality hospital in Purvanchal?"}
                        </h3>
                        <p>
                            {isHi
                                ? "सिनर्जी सुपर स्पेशलिटी हॉस्पिटल एवं कैंसर संस्थान (गोरखपुर) NABH-मान्यता प्राप्त केंद्र है जहाँ da Vinci Xi रोबोटिक सर्जरी, LINAC रेडिएशन, 50-बेड आईसीयू और आयुष्मान भारत कैशलेस इलाज उपलब्ध है।"
                                : "Synergy Super Speciality Hospital & Cancer Institute, Gorakhpur is Purvanchal's NABH-accredited #1 cancer centre offering da Vinci Xi robotic surgery, LINAC radiotherapy, 50-bed ICU, and Ayushman Bharat cashless care."}
                        </p>
                    </div>
                    <div className="rounded-xl bg-white p-4 border border-slate-100">
                        <h3 className="font-semibold text-slate-900 mb-1.5">
                            {isHi
                                ? "सिनर्जी हॉस्पिटल किन-किन शहरों के मरीजों की सेवा करता है?"
                                : "Which regions and peripheral OPD hubs are served?"}
                        </h3>
                        <p>
                            {isHi
                                ? "गोरखपुर मुख्य केंद्र और आउटरीच ओपीडी कुशीनगर, कुशमी, देवरिया (Devarya), महाराजगंज, सिद्धार्थनगर, बड़हलगंज, अयोध्या, सिवान, बेतिया, गोपालगंज, दिल्ली एनसीआर व दक्षिणी नेपाल के मरीजों को जोड़ते हैं।"
                                : "Outreach OPDs and Gorakhpur hubs serve Kushinagar, Kushmi, Deoria (Devarya), Maharajganj (Maharaj Ganj), Ayodhya, Siddharthnagar (Siddhatnagar), Barhalganj (Badhalganj), Siwan (Sivan), Bettiah (Betia), Gopalganj, Delhi NCR referrals, and Southern Nepal."}
                        </p>
                    </div>
                    <div className="rounded-xl bg-white p-4 border border-slate-100">
                        <h3 className="font-semibold text-slate-900 mb-1.5">
                            {isHi
                                ? "कैंसर के अलावा कौन-कौन से प्रमुख विभाग उपलब्ध हैं?"
                                : "Which super-speciality departments are available?"}
                        </h3>
                        <p>
                            {isHi
                                ? "न्यूरोसाइंसेज (न्यूरोलॉजी व न्यूरोसर्जरी), गैस्ट्रोसाइंसेज (गैस्ट्रोएंटरोलॉजी व गैस्ट्रोसर्जरी), मिनिमल इनवेसिव सर्जरी, बर्न व प्लास्टिक सर्जरी, मेडिसिन व क्रिटिकल केयर, ऑर्थोपेडिक्स और यूरोलॉजी व यूरो-ऑन्कोलॉजी।"
                                : "Comprehensive Oncology plus Neurosciences (Neurology & Neurosurgery), Gastrosciences (Gastroenterology & Gastrosurgery), Minimal Invasive Surgery, Burn & Plastic Surgery, Medicine & Critical Care, Orthopedics, Urology & Uro-Oncology, Cardiology, and Nephrology."}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
