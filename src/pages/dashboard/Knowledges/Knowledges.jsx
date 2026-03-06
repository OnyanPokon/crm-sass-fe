import { DataTable, DataTableHeader, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { Card } from 'antd';
import { RecipientTypes as RecipientTypeModel } from '@/models';

const RecipientTypes = () => {
  // const modal = useCrudModal();
  // const { success, error } = useNotification();
  // const { execute, ...getAllRecipientTypes } = useService(RecipientTypesService.getAll);
  // const storeRecipientTypes = useService(RecipientTypesService.store);
  // const updateRecipientTypes = useService(RecipientTypesService.update);
  // const deleteRecipientTypes = useService(RecipientTypesService.delete);
  // const [filterValues, setFilterValues] = useState({ search: '' });
  // const pagination = usePagination({ totalData: getAllRecipientTypes.totalData });

  // const fetchRecipientTypes = React.useCallback(() => {
  //     execute({
  //         page: pagination.page,
  //         perPage: pagination.perPage,
  //         search: filterValues.search
  //     });
  // }, [execute, filterValues.search, pagination.page, pagination.perPage]);

  // React.useEffect(() => {
  //     fetchRecipientTypes();
  // }, [fetchRecipientTypes]);

  // const recipientTypes = getAllRecipientTypes.data ?? [];

  const column = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.length - b.nama.length,
      searchable: true
    },
    {
      title: 'Context Text',
      dataIndex: 'context',
      sorter: (a, b) => a.context.length - b.context.length,
      searchable: true
    },
    {
      title: 'File Multiple',
      dataIndex: 'file',
      sorter: (a, b) => a.file.length - b.file.length,
      searchable: true
    }
  ];

  const onCreate = () => {};

  const onImport = () => {};

  return (
    <>
      <PageExplanation title={Modul.KNOWLEDGES} subTitle="Kelola tipe penerima pesan untuk mengelompokkan recipient seperti customer, lead, reseller, atau partner." />
      <Card title={<DataTableHeader onStore={onCreate} modul={Modul.KNOWLEDGES} model={RecipientTypeModel} onImport={onImport} />}>
        {/* <Skeleton loading={getAllRecipientTypes.isLoading}> */}
        <div className="w-full max-w-full overflow-x-auto">
          <DataTable data={[]} columns={column} />
        </div>
        {/* </Skeleton> */}
      </Card>
    </>
  );
};

export default RecipientTypes;
