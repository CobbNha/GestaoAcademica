using System;
using System.Data;
using System.Drawing;
using System.Windows.Forms;
using MySql.Data.MySqlClient;



namespace GestaoAcademica
{
    public partial class Registrar : Form
    {
        string connectionString = "Server=localhost;Database=gestao_academica;Uid=root;Pwd=;";
        MySqlConnection con;

        public Registrar()
        {
            InitializeComponent();
            con = new MySqlConnection(connectionString);
            LoadData(); // Carrega os dados ao iniciar o formulário
        }

        private void LoadData()
        {
            try
            {
                con.Open();
                string query = "SELECT * FROM usuarios";
                MySqlDataAdapter da = new MySqlDataAdapter(query, con);
                DataTable dt = new DataTable();
                da.Fill(dt);
                dataGridView_Usuarios.DataSource = dt;
                con.Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Erro ao carregar os dados: " + ex.Message);
            }
        }

        private void textBox2_TextChanged(object sender, EventArgs e)
        {

        }

        private void button1_Click(object sender, EventArgs e)
        {
            string nome = textBox_Nome.Text;
            string senha = textBox_Senha.Text;
            string tipo = comboBox_TipoDeUsuario.SelectedItem.ToString();
            string contacto = textBox_Contacto.Text;
            string email = textBox_Email.Text;

            try
            {
                using (MySqlConnection connection = new MySqlConnection(connectionString))
                {
                    connection.Open();
                    string query = "INSERT INTO usuarios (nome, senha, tipo, contacto, email) VALUES (@nome, @senha, @tipo, @contacto, @email)";
                    MySqlCommand cmd = new MySqlCommand(query, connection);
                    cmd.Parameters.AddWithValue("@nome", nome);
                    cmd.Parameters.AddWithValue("@senha", senha);
                    cmd.Parameters.AddWithValue("@tipo", tipo);
                    cmd.Parameters.AddWithValue("@contacto", contacto);
                    cmd.Parameters.AddWithValue("@email", email);
                    cmd.ExecuteNonQuery();
                }

                MessageBox.Show("Usuário adicionado com sucesso!");
                LoadData();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Erro ao adicionar usuário: " + ex.Message);
            }
        }

        private void Registrar_Load(object sender, EventArgs e)
        {

        }

        private void panel1_Paint(object sender, PaintEventArgs e)
        {

        }

        private void textBox_Nome_TextChanged(object sender, EventArgs e)
        {

        }

        private void textBox_Senha_TextChanged(object sender, EventArgs e)
        {

        }

        private void comboBox_TipoDeUsuario_SelectedIndexChanged(object sender, EventArgs e)
        {

        }

        private void textBox_Contacto_TextChanged(object sender, EventArgs e)
        {

        }

        private void textBox_Email_TextChanged(object sender, EventArgs e)
        {

        }

        private void dataGridView_Usuarios_CellContentClick(object sender, DataGridViewCellEventArgs e)
        {

        }

        private void button_Actualizar_Click(object sender, EventArgs e)
        {

        }

        private void button_Consultar_Click(object sender, EventArgs e)
        {

        }

        private void button_Eliminar_Click(object sender, EventArgs e)
        {

        }

        private void label1_Click(object sender, EventArgs e)
        {

        }
    }
}
