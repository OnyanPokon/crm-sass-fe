import { Button, Card, Image, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  return (
    <>
      <section
        style={{
          backgroundImage: `url('/image_asset/backgrounds/herobg.png')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover'
        }}
        className="relative w-full"
      >
        <div className="mx-auto flex h-screen w-full max-w-screen-xl flex-col items-center justify-center px-6 py-28">
          <Typography.Title className="max-w-xl text-center">Kelola Komunikasi Pelanggan WhatsApp dalam Satu Platform CRM</Typography.Title>
          <Button shape="round" variant="solid" color="primary" className="mt-12" onClick={() => navigate('/dashboard')}>
            Mulai Sekarang
          </Button>
        </div>
      </section>

      <section className="relative w-full bg-gray-50">
        <div className="mx-auto flex h-screen w-full max-w-screen-xl items-center justify-center px-6 py-28">
          <div className="flex w-full flex-col gap-y-2">
            <Typography.Title level={2} className="max-w-lg">
              Platform CRM WhatsApp untuk Sales, Customer Service, dan Marketing
            </Typography.Title>

            <Typography.Text className="mb-6 max-w-md">
              Kelola seluruh interaksi pelanggan melalui WhatsApp dalam satu dashboard. Kirim broadcast, tangani chat pelanggan, dan bangun hubungan pelanggan yang lebih kuat dengan sistem CRM yang terintegrasi.
            </Typography.Text>

            <div className="inline-flex items-center gap-x-4">
              <Card
                styles={{
                  body: { padding: 12 }
                }}
              >
                <div className="inline-flex items-center gap-x-4">
                  <Image src="/image_asset/figure/hearth.png" className="rounded-md" width={50} />
                  <div className="flex flex-col">
                    <b className="text-sm">Manajemen Pelanggan</b>
                  </div>
                </div>
              </Card>

              <Card
                styles={{
                  body: { padding: 12 }
                }}
              >
                <div className="inline-flex items-center gap-x-4">
                  <Image src="/image_asset/figure/fist.png" className="rounded-md" width={50} />
                  <div className="flex flex-col">
                    <b className="text-sm">Broadcast WhatsApp</b>
                  </div>
                </div>
              </Card>

              <Card
                styles={{
                  body: { padding: 12 }
                }}
              >
                <div className="inline-flex items-center gap-x-4">
                  <Image src="/image_asset/figure/ok.png" className="rounded-md" width={50} />
                  <div className="flex flex-col">
                    <b className="text-sm">Automasi Chat</b>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="w-full">
            <Image src="/image_asset/figure/cheap.png" preview={false} />
          </div>
        </div>
      </section>

      <section
        style={{
          backgroundImage: `url('/image_asset/backgrounds/featurebg.png')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover'
        }}
        className="relative w-full"
      >
        <div className="mx-auto flex w-full max-w-screen-xl items-center justify-center px-6 py-28">
          <div className="flex w-full flex-col gap-y-2 py-8">
            <Typography.Title level={2} className="max-w-md" style={{ color: '#fff' }}>
              Tingkatkan Penjualan dan Layanan Pelanggan dengan WhatsApp CRM
            </Typography.Title>

            <Typography.Text className="max-w-sm" style={{ color: '#fff' }}>
              Gunakan sistem CRM berbasis WhatsApp untuk mengelola pelanggan, meningkatkan respon tim, mengotomatisasi pesan, dan mempercepat pertumbuhan bisnis Anda.
            </Typography.Text>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
