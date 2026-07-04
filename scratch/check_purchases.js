import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://oxmfdbhmurweboodezdc.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94bWZkYmhtdXJ3ZWJvb2RlemRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5MjE1MzgsImV4cCI6MjA5MzQ5NzUzOH0.RuAO3pAYjjXvrjinwyqIo1jtYS7brnhloirL7TKkyFk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function updateEliana() {
  const { data, error } = await supabase
    .from('compradores_somos_infieles')
    .update({ 
      estado_pago: 'aprobado',
      mp_payment_id: '166790729162'
    })
    .eq('email', 'elianass1204@gmail.com')
    .select();

  if (error) {
    console.error("Error updating:", error);
    return;
  }

  console.log("Updated Eliana's record with payment ID:");
  console.table(data);
}

updateEliana();
