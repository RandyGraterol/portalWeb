import { motion } from 'framer-motion';
import { Heart, Code, Globe } from 'lucide-react';

const Footer = () => {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.8 }}
      className="bg-background border-t border-border p-6 mt-auto w-full"
    >
      <div className="w-full px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="text-center md:text-left"
          >
            <h3 className="text-lg font-semibold text-primary mb-2">Portal Estudiantil</h3>
            <p className="text-sm text-muted-foreground">
              Tu plataforma académica integral para gestionar todos tus procesos universitarios.
            </p>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            <h4 className="font-medium text-foreground mb-2">Contacto</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>📧 soporte@universidad.edu</p>
              <p>📞 +58 (555) 123-4567</p>
              <p>🏢 Rectorado,unerg</p>
            </div>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            className="text-center md:text-right"
          >
            <div className="flex items-center justify-center md:justify-end gap-2 text-sm text-muted-foreground">
              <span>Hecho con</span>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Heart className="h-4 w-4 text-red-500 fill-current" />
              </motion.div>
              <span>para estudiantes</span>
            </div>
            <div className="flex items-center justify-center md:justify-end gap-4 mt-2">
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <Code className="h-4 w-4 text-primary" />
              </motion.div>
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <Globe className="h-4 w-4 text-primary" />
              </motion.div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              © 2025 Universidad Nacional Experimental Romulo Gallegos. Todos los derechos reservados.
            </p>
          </motion.div>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;