const PageLayout = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 bg-linear-to-b from-fuchsia-50 to-indigo-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-indigo-800 mb-8 text-center">
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
