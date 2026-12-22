-- =============================================================================
-- ZACKY Personal Portfolio — Approved Seed Data
-- Contains ONLY approved factual information (FINORA + approved bio/intro).
-- =============================================================================

INSERT INTO public.projects (
  slug,
  title,
  subtitle_en,
  subtitle_id,
  description_en,
  description_id,
  problem_en,
  problem_id,
  features_en,
  features_id,
  tech_stack,
  screenshots,
  github_url,
  live_demo_url,
  is_featured,
  is_published,
  sort_order
)
VALUES (
  'finora',
  'FINORA',
  'Personal Finance Tracking Application',
  'Aplikasi Pelacak Keuangan Pribadi',
  'FINORA is a personal finance tracking application designed to help users manage and monitor their personal finances through an intuitive dashboard.',
  'FINORA adalah aplikasi pelacak keuangan pribadi yang dirancang untuk membantu pengguna mengelola dan memantau keuangan pribadi mereka melalui dashboard yang intuitif.',
  'Many individuals struggle to keep track of daily income, expenses, and monthly category budgets in one clear place. FINORA provides a clean, local-first web interface so users can record transactions, watch spending limits, and understand financial patterns without complex setup.',
  'Banyak orang kesulitan memantau pemasukan harian, pengeluaran, dan batas anggaran bulanan dalam satu tempat yang jelas. FINORA menghadirkan antarmuka web yang bersih dan berbasis penyimpanan lokal sehingga pengguna dapat mencatat transaksi, memantau batas anggaran, dan memahami pola keuangan dengan praktis.',
  '["Dashboard","Transaction Management","Budget Management","Financial Analytics","Recent Transactions","Settings"]'::jsonb,
  '["Dashboard","Manajemen Transaksi","Manajemen Anggaran","Analitik Keuangan","Transaksi Terbaru","Pengaturan"]'::jsonb,
  '["React","Vite","JavaScript","CSS","LocalStorage"]'::jsonb,
  '[
    {"src":"/assets/finora/dashboard.jpg","label_en":"Dashboard","label_id":"Dashboard","alt_en":"FINORA Dashboard screen displaying balance summary, financial chart, and budget overview","alt_id":"Tampilan Dashboard FINORA menampilkan ringkasan saldo, grafik keuangan, dan ringkasan anggaran"},
    {"src":"/assets/finora/transactions.jpg","label_en":"Transactions","label_id":"Transaksi","alt_en":"FINORA Transactions screen with income and expense filters","alt_id":"Tampilan Transaksi FINORA dengan filter pemasukan dan pengeluaran"},
    {"src":"/assets/finora/budgets.jpg","label_en":"Budgets","label_id":"Anggaran","alt_en":"FINORA Budget Management screen for setting monthly category limits","alt_id":"Tampilan Manajemen Anggaran FINORA untuk mengatur batas pengeluaran bulanan per kategori"},
    {"src":"/assets/finora/analytics.jpg","label_en":"Analytics","label_id":"Analitik","alt_en":"FINORA Financial Analytics screen showing savings ratio and spending distribution","alt_id":"Tampilan Analitik Keuangan FINORA menampilkan rasio tabungan dan distribusi pengeluaran"}
  ]'::jsonb,
  'https://github.com/zackyrabani29-pixel/keuangan-pribadi',
  '',
  true,
  true,
  1
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.portfolio_content (key, section, value_en, value_id)
VALUES
  (
    'hero.intro',
    'hero',
    'Information Systems student at Universitas Pamulang, Kampus Serang, passionate about turning curiosity into practical solutions through Data Science, Analytics, AI, and Software Development.',
    'Mahasiswa Sistem Informasi di Universitas Pamulang, Kampus Serang yang antusias mengubah rasa ingin tahu menjadi solusi nyata melalui Data Science, Data Analytics, AI, dan Pengembangan Perangkat Lunak.'
  ),
  (
    'about.bio',
    'about',
    E'I am an Information Systems student at Universitas Pamulang, Kampus Serang, with a strong interest in technology, particularly Data Science, Data Analytics, and Artificial Intelligence.\n\nI enjoy learning new things, exploring technologies, and turning ideas into practical solutions through experimentation and continuous learning.\n\nCurrently, I am developing my skills in programming, data processing, and application development.\n\nFor me, technology is not just about writing code, but about creating meaningful solutions through creativity, logic, and problem-solving.',
    E'Saya adalah mahasiswa Sistem Informasi di Universitas Pamulang, Kampus Serang, dengan minat yang besar di bidang teknologi, khususnya Data Science, Data Analytics, dan Artificial Intelligence.\n\nSaya senang mempelajari hal-hal baru, mengeksplorasi berbagai teknologi, serta mengubah ide menjadi solusi praktis melalui eksperimen dan pembelajaran berkelanjutan.\n\nSaat ini, saya terus mengembangkan kemampuan saya dalam pemrograman, pengolahan data, dan pengembangan aplikasi.\n\nBagi saya, teknologi bukan sekadar menulis kode, melainkan menciptakan solusi yang bermakna melalui kreativitas, logika, dan pemecahan masalah.'
  )
ON CONFLICT (key) DO NOTHING;
