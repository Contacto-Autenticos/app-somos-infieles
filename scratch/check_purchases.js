import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://oxmfdbhmurweboodezdc.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94bWZkYmhtdXJ3ZWJvb2RlemRjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5MjE1MzgsImV4cCI6MjA5MzQ5NzUzOH0.RuAO3pAYjjXvrjinwyqIo1jtYS7brnhloirL7TKkyFk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixJairo() {
  const email = 'j_usme@hotmail.com';

  // Check current status
  const { data: currentData, error: currentError } = await supabase
    .from('compradores_somos_infieles')
    .select('*')
    .eq('email', email);

  console.log("Current record:");
  console.table(currentData);

  // Update status
  const { data, error } = await supabase
    .from('compradores_somos_infieles')
    .update({ estado_pago: 'pagado' })
    .eq('email', email)
    .select();

  if (error) {
    console.error("Error updating:", error);
    return;
  }

  console.log("\nUpdated record:");
  console.table(data);
}

fixJairo();
