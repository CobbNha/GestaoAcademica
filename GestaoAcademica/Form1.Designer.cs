using System;
using System.Data;
using System.Windows.Forms;
using MySql.Data.MySqlClient;

namespace GestaoAcademica
{
    public partial class Form1 : Form
    {
        string connectionString = "Server=localhost;Database=gestao_academica;Uid=root;Pwd=;";
        MySqlConnection con;

        public Form1()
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
                MySqlDataAdapter da = new MySqlDataAdapter("SELECT * FROM estudantes", con);
                DataTable dt = new DataTable();
                da.Fill(dt);
                dataGridView1.DataSource = dt;
                con.Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message);
            }
        }



        private void btnAdicionar_Click(object sender, EventArgs e)
        {
            try
            {
                using (MySqlConnection con = new MySqlConnection(connectionString))
                {
                    con.Open();
                    string query = "INSERT INTO estudantes (nome, idade, sexo, contacto, curso, ano) " +
                                   "VALUES (@nome, @idade, @sexo, @contacto, @curso, @ano)";
                    MySqlCommand cmd = new MySqlCommand(query, con);
                    cmd.Parameters.AddWithValue("@nome", txtNome.Text);
                    cmd.Parameters.AddWithValue("@idade", txtIdade.Text);
                    cmd.Parameters.AddWithValue("@sexo", cmbSexo.SelectedItem.ToString());
                    cmd.Parameters.AddWithValue("@contacto", txtContacto.Text);
                    cmd.Parameters.AddWithValue("@curso", cmbCurso.SelectedItem.ToString());
                    cmd.Parameters.AddWithValue("@ano", txtAno.Text);
                    cmd.ExecuteNonQuery();
                }
                LoadData();
                MessageBox.Show("Estudante adicionado com sucesso!");
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message);
            }
        }


        private void btnAtualizar_Click(object sender, EventArgs e)
        {
            try
            {
                con.Open();
                string query = "UPDATE estudantes SET nome = @nome, idade = @idade, sexo = @sexo, contacto = @contacto, curso = @curso, ano = @ano WHERE id = @id";
                MySqlCommand cmd = new MySqlCommand(query, con);
                cmd.Parameters.AddWithValue("@id", dataGridView1.SelectedRows[0].Cells[0].Value.ToString());
                cmd.Parameters.AddWithValue("@nome", txtNome.Text);
                cmd.Parameters.AddWithValue("@idade", txtIdade.Text);
                cmd.Parameters.AddWithValue("@sexo", cmbSexo.SelectedItem.ToString());
                cmd.Parameters.AddWithValue("@contacto", txtContacto.Text);
                cmd.Parameters.AddWithValue("@curso", cmbCurso.SelectedItem.ToString());
                cmd.Parameters.AddWithValue("@ano", txtAno.Text);
                cmd.ExecuteNonQuery();
                con.Close();
                LoadData();
                MessageBox.Show("Informação atualizada com sucesso!");
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message);
            }
        }

        // Função para limpar os campos do formulário
        private void LimparCampos()
        {
            txtNome.Clear();
            txtIdade.Clear();
            cmbSexo.SelectedIndex = -1;
            txtContacto.Clear();
            cmbCurso.SelectedIndex = -1;
            txtAno.Clear();
        }

     



       


        private TextBox txtAno;
        private Button btnLimpar;
        private Panel panel1;
        private Panel panel2;
        private Panel panel3;
        private Panel panel4;
        private Panel panel5;
        private PictureBox pictureBox1;
    }


    

}
